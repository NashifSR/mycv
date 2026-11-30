"use client";

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Loader2,
  Upload,
  FileText,
  X,
  AlertCircle,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";

import useAssets from "@/API/useAssets";

// ============================================================
// CONSTANTS
// ============================================================

// Stable references: inline `= {}` / `= []` defaults create a new object
// on every render, which breaks memoization and effect dependencies.
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const INPUT_CLASSES =
  "w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500";

const LABEL_CLASSES = "block text-xs font-semibold text-zinc-700";

const DROPZONE_CLASSES =
  "relative flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center hover:bg-zinc-100 focus-within:ring-2 focus-within:ring-zinc-400";

// ============================================================
// HELPERS
// ============================================================

const getPathValue = (object, path) => {
  if (!object || !path) return undefined;
  return path.split(".").reduce((current, key) => current?.[key], object);
};

const getInitialValues = (fields, initialValues) => {
  const values = {};

  fields.forEach((field) => {
    const rawValue =
      initialValues?.[field.name] ??
      field.defaultValue ??
      field.value ??
      (["multiselect", "tags", "repeater"].includes(field.type)
        ? []
        : field.type === "checkbox" || field.type === "switch"
          ? false
          : "");

    values[field.name] =
      field.type === "number" && rawValue !== ""
        ? Number(rawValue)
        : rawValue;
  });

  return values;
};

const getInitialMetadata = (fields, metadata) => {
  const values = {};

  fields.forEach((field) => {
    const rawValue =
      metadata?.[field.name] ?? field.defaultValue ?? field.value ?? "";

    values[field.name] =
      field.type === "json" && typeof rawValue !== "string"
        ? JSON.stringify(rawValue, null, 2)
        : rawValue;
  });

  return values;
};

const getImageUrl = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.photoURL ||
      value.src ||
      ""
    );
  }

  return "";
};

const normalizeOptions = (options = EMPTY_ARRAY) =>
  options.map((option) => {
    if (option && typeof option === "object" && !Array.isArray(option)) {
      return {
        label: option.label ?? String(option.value ?? ""),
        value: option.value ?? "",
      };
    }
    return { label: String(option), value: option };
  });

const isFieldVisible = (field, values) => {
  if (typeof field.showIf === "function") {
    return Boolean(field.showIf(values));
  }

  if (field.dependsOn) {
    const dependentValue = values[field.dependsOn];

    if (field.equals !== undefined) return dependentValue === field.equals;
    if (field.notEquals !== undefined) return dependentValue !== field.notEquals;
    if (field.isTruthy) return Boolean(dependentValue);
  }

  return true;
};

// Cheap identity for "did the field list change shape?" (replaces
// JSON.stringify of the whole config on every render).
const fieldsSignature = (list) =>
  list.map((f) => `${f.name}:${f.type || "text"}`).join("|");

const getErrorMessage = (err) =>
  err?.response?.data?.error ||
  err?.message ||
  "Something went wrong while saving.";

// Browsers anchor the HTML `pattern` attribute to the whole value.
const matchesPattern = (pattern, value) => {
  try {
    return new RegExp(`^(?:${pattern})$`).test(value);
  } catch {
    return true; // an invalid pattern shouldn't block saving
  }
};

// Runs an effect on updates only, not on first mount.
const useUpdateEffect = (effect, deps) => {
  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return undefined;
    }
    return effect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

// ============================================================
// IMAGE PREVIEW
// ============================================================

const ImagePreview = ({ file, value, label }) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [imageError, setImageError] = useState(false);

  const existingUrl = getImageUrl(value);

  useEffect(() => {
    setImageError(false);

    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file, existingUrl]);

  const imageUrl = previewUrl || existingUrl;

  if (!imageUrl || imageError) {
    return (
      <div className="flex h-36 w-36 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-zinc-400">
        <ImageIcon size={28} aria-hidden="true" />
        <span className="mt-2 text-[11px]">
          {imageError ? "Unable to display image" : "No image selected"}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="h-36 w-36 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
        <img
          src={imageUrl}
          alt={label || "Image preview"}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      </div>

      <p className="max-w-36 truncate text-center text-[10px] text-zinc-500">
        {file ? "New image preview" : "Current image"}
      </p>
    </div>
  );
};

// ============================================================
// TOGGLE (checkbox + switch share one component, main + metadata)
// ============================================================

const Toggle = ({ id, variant, checked, disabled, required, text, onChange }) => {
  if (variant === "switch") {
    return (
      <label className="flex cursor-pointer items-center gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        {/* The knob is a pseudo-element on the track itself: `peer-*`
            only works on siblings, so a child element could never move. */}
        <span className="relative h-6 w-11 rounded-full bg-zinc-300 transition after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition after:content-[''] peer-checked:bg-zinc-900 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400" />
        <span className="text-sm text-zinc-700">{text}</span>
      </label>
    );
  }

  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-zinc-700">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        required={required}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-zinc-300"
      />
      <span>{text}</span>
    </label>
  );
};

// ============================================================
// RELATION FIELD
// ============================================================

const RelationField = ({ id, field, value, disabled, onChange }) => {
  const relation = field.relation || EMPTY_OBJECT;

  const {
    assetType,
    labelField = "data.name",
    valueField = "id",
    filters = EMPTY_OBJECT, // stable defaults: new {} each render can
    sort = EMPTY_OBJECT, //    make useAssets refetch in a loop
    filterRecord,
  } = relation;

  const { assets: fetched, loading, error } = useAssets({
    type: assetType || "all",
    filters,
    sort,
  });

  const assets = fetched ?? EMPTY_ARRAY;

  const options = useMemo(
    () =>
      assets
        .filter((asset) =>
          typeof filterRecord === "function" ? filterRecord(asset) : true
        )
        .map((asset) => ({
          value: getPathValue(asset, valueField),
          label: getPathValue(asset, labelField),
        }))
        .filter(
          (option) =>
            option.value !== undefined &&
            option.value !== null &&
            option.label !== undefined &&
            option.label !== null
        ),
    [assets, valueField, labelField, filterRecord]
  );

  return (
    <div className="space-y-1.5">
      <select
        id={id}
        value={value ?? ""}
        disabled={disabled || loading}
        required={field.required}
        onChange={(event) => {
          const selectedValue = event.target.value;

          if (!selectedValue) {
            onChange("", null);
            return;
          }

          const selectedAsset =
            assets.find(
              (asset) =>
                String(getPathValue(asset, valueField)) ===
                String(selectedValue)
            ) || null;

          onChange(selectedValue, selectedAsset);
        }}
        className={INPUT_CLASSES}
      >
        <option value="">
          {loading ? "Loading options..." : `Select ${field.label}`}
        </option>

        {options.map((option) => (
          <option key={String(option.value)} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-xs text-red-600">Unable to load related records.</p>
      )}

      {!loading && !error && options.length === 0 && (
        <p className="text-xs text-amber-600">No available records found.</p>
      )}
    </div>
  );
};

// ============================================================
// REPEATER FIELD
// ============================================================

const RepeaterField = ({ id, labelId, field, value, disabled, onChange }) => {
  const items = Array.isArray(value) ? value : EMPTY_ARRAY;
  const subFields = field.fields || EMPTY_ARRAY;
  const itemLabel = field.itemLabel || "Item";

  const updateItem = (index, name, newValue) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [name]: newValue };
    onChange(updated);
  };

  const addItem = () => {
    const newItem = {};

    subFields.forEach((subField) => {
      newItem[subField.name] =
        subField.defaultValue ??
        (subField.type === "checkbox" || subField.type === "switch"
          ? false
          : "");
    });

    onChange([...items, newItem]);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div role="group" aria-labelledby={labelId} className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="rounded-xl border border-zinc-200 bg-zinc-50 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">
              {itemLabel} {index + 1}
            </span>

            <button
              type="button"
              disabled={disabled}
              onClick={() => removeItem(index)}
              aria-label={`Remove ${itemLabel} ${index + 1}`}
              className="rounded p-1 text-red-500 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {subFields.map((subField) => {
              const subId = `${id}-${index}-${subField.name}`;
              const subValue = item[subField.name];

              return (
                <div key={subField.name} className="space-y-1">
                  <label
                    htmlFor={subId}
                    className="text-xs font-medium text-zinc-600"
                  >
                    {subField.label}
                  </label>

                  {subField.type === "select" ? (
                    <select
                      id={subId}
                      value={subValue ?? ""}
                      disabled={disabled}
                      onChange={(event) =>
                        updateItem(index, subField.name, event.target.value)
                      }
                      className={INPUT_CLASSES}
                    >
                      <option value="">Select {subField.label}</option>

                      {normalizeOptions(subField.options).map((option) => (
                        <option key={String(option.value)} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : subField.type === "checkbox" ||
                    subField.type === "switch" ? (
                    <input
                      id={subId}
                      type="checkbox"
                      checked={Boolean(subValue)}
                      disabled={disabled}
                      onChange={(event) =>
                        updateItem(index, subField.name, event.target.checked)
                      }
                    />
                  ) : (
                    <input
                      id={subId}
                      type={subField.type || "text"}
                      value={subValue ?? ""}
                      min={subField.min}
                      max={subField.max}
                      step={subField.step}
                      disabled={disabled}
                      onChange={(event) =>
                        updateItem(
                          index,
                          subField.name,
                          subField.type === "number"
                            ? event.target.value === ""
                              ? ""
                              : Number(event.target.value)
                            : event.target.value
                        )
                      }
                      className={INPUT_CLASSES}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addItem}
        className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:opacity-50"
      >
        <Plus size={15} aria-hidden="true" />
        {field.addLabel || "Add Item"}
      </button>
    </div>
  );
};

// ============================================================
// FIELD ROW
// One memoized unit per field (label + control + description), used for
// both main fields and metadata. It only re-renders when ITS props change,
// so typing in one input no longer re-renders every other field.
// ============================================================

const FieldRow = memo(function FieldRow({
  field,
  id,
  value,
  selectedFiles = EMPTY_ARRAY,
  busy,
  className,
  onChange,
  onFiles,
  onRemoveFile,
  onRelationChange,
}) {
  const {
    name,
    label,
    type = "text",
    placeholder,
    required = false,
    options = EMPTY_ARRAY,
    rows = 4,
    multiple = false,
    accept,
    min,
    max,
    step,
  } = field;

  const isDisabled = Boolean(field.disabled) || busy;
  const labelId = `${id}-label`;
  const resolvedPlaceholder =
    placeholder || `Enter ${String(label || name).toLowerCase()}...`;

  const renderControl = () => {
    // IMAGE
    if (type === "image") {
      const selectedFile = selectedFiles[0] || null;

      return (
        <div className="flex flex-col gap-4 sm:flex-row">
          <ImagePreview file={selectedFile} value={value} label={label} />

          <div className="flex-1 space-y-3">
            <label className={DROPZONE_CLASSES}>
              <Upload className="mb-2 h-5 w-5 text-zinc-500" aria-hidden="true" />

              <span className="text-xs font-medium text-zinc-700">
                {selectedFile ? "Choose another image" : "Upload image"}
              </span>

              <span className="mt-1 text-[11px] text-zinc-500">
                Supported image formats
              </span>

              <input
                id={id}
                type="file"
                accept={accept || "image/*"}
                disabled={isDisabled}
                required={required && !value && !selectedFile}
                onChange={(event) => {
                  onFiles?.(name, event.target.files, false);
                  event.target.value = "";
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>

            {selectedFile && (
              <div className="flex items-center justify-between rounded-md border p-2 text-xs">
                <span className="truncate">{selectedFile.name}</span>

                <button
                  type="button"
                  onClick={() => onRemoveFile?.(name, 0)}
                  disabled={isDisabled}
                  aria-label={`Remove ${selectedFile.name}`}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    // FILE
    if (type === "file") {
      return (
        <div className="space-y-3">
          <label className={DROPZONE_CLASSES}>
            <Upload className="mb-2 h-5 w-5 text-zinc-500" aria-hidden="true" />

            <span className="text-xs font-medium text-zinc-700">
              Click to upload
            </span>

            <span className="mt-1 text-[11px] text-zinc-500">
              {multiple ? "Select multiple files" : "Select a file"}
            </span>

            <input
              id={id}
              type="file"
              accept={accept || "*/*"}
              multiple={multiple}
              disabled={isDisabled}
              required={required && !value && selectedFiles.length === 0}
              onChange={(event) => {
                onFiles?.(name, event.target.files, multiple);
                event.target.value = "";
              }}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>

          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center justify-between rounded-md border p-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText size={15} aria-hidden="true" />
                <span className="truncate">{file.name}</span>
              </div>

              <button
                type="button"
                disabled={isDisabled}
                onClick={() => onRemoveFile?.(name, index)}
                aria-label={`Remove ${file.name}`}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      );
    }

    // RELATION
    if (type === "relation") {
      return (
        <RelationField
          id={id}
          field={field}
          value={value}
          disabled={isDisabled}
          onChange={(selectedValue, selectedAsset) =>
            onRelationChange?.(field, selectedValue, selectedAsset)
          }
        />
      );
    }

    // SELECT
    if (type === "select") {
      return (
        <select
          id={id}
          value={value}
          disabled={isDisabled}
          required={required}
          onChange={(event) => onChange(name, event.target.value, type)}
          className={INPUT_CLASSES}
        >
          <option value="">{placeholder || `Select ${label}`}</option>

          {normalizeOptions(options).map((option) => (
            <option key={String(option.value)} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    // MULTISELECT
    if (type === "multiselect") {
      return (
        <select
          id={id}
          multiple
          value={Array.isArray(value) ? value : EMPTY_ARRAY}
          disabled={isDisabled}
          required={required}
          onChange={(event) =>
            onChange(
              name,
              Array.from(event.target.selectedOptions, (o) => o.value),
              type
            )
          }
          className={`${INPUT_CLASSES} min-h-[120px]`}
        >
          {normalizeOptions(options).map((option) => (
            <option key={String(option.value)} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    // RADIO
    if (type === "radio") {
      return (
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className="flex flex-wrap gap-4"
        >
          {normalizeOptions(options).map((option) => (
            <label
              key={String(option.value)}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700"
            >
              <input
                type="radio"
                name={id}
                value={option.value}
                checked={String(value) === String(option.value)}
                disabled={isDisabled}
                required={required}
                onChange={() => onChange(name, option.value, type)}
              />
              {option.label}
            </label>
          ))}
        </div>
      );
    }

    // CHECKBOX / SWITCH
    if (type === "checkbox" || type === "switch") {
      return (
        <Toggle
          id={id}
          variant={type}
          checked={Boolean(value)}
          disabled={isDisabled}
          required={required}
          text={
            type === "switch"
              ? field.checkboxLabel || (value ? "Enabled" : "Disabled")
              : field.checkboxLabel || label
          }
          onChange={(checked) => onChange(name, checked, type)}
        />
      );
    }

    // TAGS
    if (type === "tags") {
      const tags = Array.isArray(value) ? value : EMPTY_ARRAY;

      const commitTag = (input) => {
        const newTag = input.value.trim();
        if (newTag && !tags.includes(newTag)) {
          onChange(name, [...tags, newTag], type);
        }
        input.value = "";
      };

      return (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-700"
              >
                {tag}

                <button
                  type="button"
                  disabled={isDisabled}
                  aria-label={`Remove tag ${tag}`}
                  onClick={() =>
                    onChange(
                      name,
                      tags.filter((_, i) => i !== index),
                      type
                    )
                  }
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>

          <input
            id={id}
            type="text"
            disabled={isDisabled}
            placeholder={placeholder || "Type and press Enter"}
            className={INPUT_CLASSES}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              commitTag(event.currentTarget);
            }}
            // A tag typed but never confirmed with Enter used to be lost on save.
            onBlur={(event) => commitTag(event.currentTarget)}
          />
        </div>
      );
    }

    // REPEATER
    if (type === "repeater") {
      return (
        <RepeaterField
          id={id}
          labelId={labelId}
          field={field}
          value={value}
          disabled={isDisabled}
          onChange={(newValue) => onChange(name, newValue, type)}
        />
      );
    }

    // TEXTAREA / JSON
    if (type === "textarea" || type === "json") {
      return (
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={resolvedPlaceholder}
          disabled={isDisabled}
          required={required}
          onChange={(event) => onChange(name, event.target.value, type)}
          className={`${INPUT_CLASSES} ${type === "json" ? "font-mono" : ""}`}
        />
      );
    }

    // STANDARD INPUTS
    return (
      <input
        id={id}
        type={type === "datetime" ? "datetime-local" : type}
        value={value}
        min={min}
        max={max}
        step={step}
        minLength={field.minLength}
        maxLength={field.maxLength}
        pattern={field.pattern}
        placeholder={resolvedPlaceholder}
        disabled={isDisabled}
        required={required}
        onChange={(event) =>
          onChange(
            name,
            type === "number" || type === "range"
              ? event.target.value === ""
                ? ""
                : Number(event.target.value)
              : event.target.value,
            type
          )
        }
        className={INPUT_CLASSES}
      />
    );
  };

  const hasOwnLabel = type === "checkbox" || type === "switch";
  const isGroup = type === "radio" || type === "repeater";

  const labelContent = (
    <>
      {label}
      {required && (
        <span className="ml-0.5 text-red-500" aria-hidden="true">
          *
        </span>
      )}
    </>
  );

  return (
    <div className={className}>
      {!hasOwnLabel &&
        (isGroup ? (
          <span id={labelId} className={LABEL_CLASSES}>
            {labelContent}
          </span>
        ) : (
          <label htmlFor={id} className={LABEL_CLASSES}>
            {labelContent}
          </label>
        ))}

      {renderControl()}

      {field.description && (
        <p className="text-xs text-zinc-500">{field.description}</p>
      )}
    </div>
  );
});

// ============================================================
// ASSET FORM
// ============================================================

const AssetForm = ({
  fields = EMPTY_ARRAY,
  metadataFields = EMPTY_ARRAY,
  initialValues = EMPTY_OBJECT,
  assetId = null,
  metadata = EMPTY_OBJECT,
  submitLabel,
  cancelLabel = "Cancel",
  onSuccess,
  onCancel,
}) => {
  const formId = useId();

  // NOTE: called with no arguments only to get the mutations. If this hook
  // fetches a list by default, every form open triggers that fetch.
  const { createAsset, updateAsset, loading, error } = useAssets();

  const [formData, setFormData] = useState(() =>
    getInitialValues(fields, initialValues)
  );
  const [metadataFormData, setMetadataFormData] = useState(() =>
    getInitialMetadata(metadataFields, metadata)
  );
  const [files, setFiles] = useState({});
  const [metadataError, setMetadataError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const submittingRef = useRef(false);

  // ----------------------------------------------------------
  // Reset logic
  // Main form: only when the record or field shape changes.
  // Metadata is reset separately, and ONLY when the values of the
  // metadata fields themselves change. Before, any change to the metadata
  // object (e.g. profileId finishing loading) wiped everything the user had
  // already typed.
  // ----------------------------------------------------------
  const fieldsSig = useMemo(() => fieldsSignature(fields), [fields]);
  const metadataFieldsSig = useMemo(
    () => fieldsSignature(metadataFields),
    [metadataFields]
  );
  const initialValuesKey = useMemo(
    () => JSON.stringify(initialValues),
    [initialValues]
  );
  const metadataValuesKey = useMemo(
    () =>
      JSON.stringify(metadataFields.map((f) => metadata?.[f.name] ?? null)),
    [metadataFields, metadata]
  );

  useUpdateEffect(() => {
    setFormData(getInitialValues(fields, initialValues));
    setFiles({});
    setSubmitError("");
    return undefined;
  }, [assetId, fieldsSig, initialValuesKey]);

  useUpdateEffect(() => {
    setMetadataFormData(getInitialMetadata(metadataFields, metadata));
    setMetadataError("");
    return undefined;
  }, [assetId, metadataFieldsSig, metadataValuesKey]);

  // ----------------------------------------------------------
  // Handlers (stable identities so memoized rows don't re-render)
  // ----------------------------------------------------------
  const handleChange = useCallback((name, value, type) => {
    setFormData((current) => ({
      ...current,
      [name]: type === "number" && value !== "" ? Number(value) : value,
    }));
    setSubmitError("");
  }, []);

  const handleMetadataChange = useCallback((name, value, type) => {
    setMetadataFormData((current) => ({
      ...current,
      [name]: type === "number" && value !== "" ? Number(value) : value,
    }));
    setMetadataError("");
  }, []);

  const handleRelationChange = useCallback(
    (field, selectedValue, selectedAsset) => {
      const populated = {};

      if (selectedAsset && field.relation?.populate) {
        Object.entries(field.relation.populate).forEach(
          ([targetField, sourcePath]) => {
            populated[targetField] = getPathValue(selectedAsset, sourcePath);
          }
        );
      }

      // One state update instead of two.
      setFormData((current) => ({
        ...current,
        [field.name]: selectedValue,
        ...populated,
      }));
      setSubmitError("");
    },
    []
  );

  const handleFileChange = useCallback((name, selectedFiles, multiple) => {
    const selected = Array.from(selectedFiles || []);

    setFiles((current) => {
      if (!multiple) return { ...current, [name]: selected.slice(0, 1) };

      // Multiple: add to the existing selection, skipping duplicates.
      const existing = current[name] || [];
      const seen = new Set(
        existing.map((f) => `${f.name}-${f.size}-${f.lastModified}`)
      );
      const added = selected.filter(
        (f) => !seen.has(`${f.name}-${f.size}-${f.lastModified}`)
      );

      return { ...current, [name]: [...existing, ...added] };
    });

    setSubmitError("");
  }, []);

  const handleRemoveFile = useCallback((fieldName, fileIndex) => {
    setFiles((current) => ({
      ...current,
      [fieldName]: (current[fieldName] || []).filter(
        (_, index) => index !== fileIndex
      ),
    }));
  }, []);

  // ----------------------------------------------------------
  // Derived: computed once per formData change, not 3x per render
  // ----------------------------------------------------------
  const visibleFields = useMemo(
    () =>
      fields.filter(
        (field) => field.type !== "hidden" && isFieldVisible(field, formData)
      ),
    [fields, formData]
  );

  // ----------------------------------------------------------
  // Validation
  // ----------------------------------------------------------
  const validateForm = () => {
    for (const field of fields) {
      if (!isFieldVisible(field, formData)) continue;

      const value = formData[field.name];

      if (field.required) {
        const empty =
          value === "" ||
          value === null ||
          value === undefined ||
          (Array.isArray(value) && value.length === 0);

        if (empty && !files[field.name]?.length) {
          return `${field.label} is required.`;
        }
      }

      if (typeof value === "number") {
        if (field.min !== undefined && value < field.min) {
          return `${field.label} must be at least ${field.min}.`;
        }
        if (field.max !== undefined && value > field.max) {
          return `${field.label} must not exceed ${field.max}.`;
        }
      }

      if (typeof value === "string") {
        if (field.minLength && value.length < field.minLength) {
          return `${field.label} must contain at least ${field.minLength} characters.`;
        }
        if (field.maxLength && value.length > field.maxLength) {
          return `${field.label} must not exceed ${field.maxLength} characters.`;
        }
        if (
          field.pattern &&
          value !== "" &&
          !matchesPattern(field.pattern, value)
        ) {
          return (
            field.patternMessage || `${field.label} has an invalid format.`
          );
        }
      }

      if (typeof field.validate === "function") {
        const message = field.validate(value, formData);
        if (message) return message;
      }
    }

    return null;
  };

  // ----------------------------------------------------------
  // Submit
  // ----------------------------------------------------------
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return; // block double submits

    setMetadataError("");
    setSubmitError("");

    const validationMessage = validateForm();
    if (validationMessage) {
      setSubmitError(validationMessage);
      return;
    }

    const parsedMetadata = {};

    for (const field of metadataFields) {
      const value = metadataFormData[field.name];

      if (field.type === "json") {
        try {
          parsedMetadata[field.name] = JSON.parse(value || "null");
        } catch {
          setMetadataError(`Invalid JSON in "${field.label}".`);
          return;
        }
      } else {
        parsedMetadata[field.name] = value;
      }
    }

    submittingRef.current = true;

    try {
      const payload = {
        ...metadata,
        ...parsedMetadata,
        data: { ...formData },
      };

      const formDataToSend = new FormData();
      formDataToSend.append("data", JSON.stringify(payload));

      Object.entries(files).forEach(([fieldName, selectedFiles]) => {
        selectedFiles?.forEach((file) => formDataToSend.append(fieldName, file));
      });

      let result;

      try {
        result = assetId
          ? await updateAsset(assetId, formDataToSend)
          : await createAsset(formDataToSend);
      } catch (err) {
        setSubmitError(getErrorMessage(err));
        return;
      }

      // The record IS saved at this point. A failure in the follow-up step
      // (redirect, refresh) must not look like a failed save, or people
      // retry and create duplicates.
      if (typeof onSuccess === "function") {
        try {
          await onSuccess(result);
        } catch (err) {
          setSubmitError(
            `Saved, but the follow-up step failed: ${getErrorMessage(err)}`
          );
        }
      }
    } finally {
      submittingRef.current = false;
    }
  };

  // ----------------------------------------------------------
  // UI
  // ----------------------------------------------------------
  const shownError =
    submitError ||
    (error ? error?.response?.data?.error || error?.message || "" : "");

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {(shownError || error) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{shownError || "Something went wrong while saving."}</span>
        </div>
      )}

      {/* MAIN FIELDS: two-column grid; full width unless fullWidth === false */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {visibleFields.map((field) => (
          <FieldRow
            key={field.name}
            field={field}
            id={`${formId}-${field.name}`}
            value={formData[field.name] ?? ""}
            selectedFiles={files[field.name]}
            busy={loading}
            className={`space-y-1.5 ${
              field.fullWidth === false ? "sm:col-span-1" : "sm:col-span-2"
            }`}
            onChange={handleChange}
            onFiles={handleFileChange}
            onRemoveFile={handleRemoveFile}
            onRelationChange={handleRelationChange}
          />
        ))}
      </div>

      {/* METADATA */}
      {metadataFields.length > 0 && (
        <div className="space-y-5 border-t border-zinc-200 pt-6">
          <div>
            <h3 className="text-sm font-bold text-zinc-900">
              Advanced Metadata
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Configure system-level properties.
            </p>
          </div>

          {metadataFields.map((field) => (
            <FieldRow
              key={field.name}
              field={field}
              id={`${formId}-meta-${field.name}`}
              value={metadataFormData[field.name] ?? ""}
              busy={loading}
              className="space-y-1.5"
              onChange={handleMetadataChange}
            />
          ))}

          {metadataError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            >
              {metadataError}
            </div>
          )}
        </div>
      )}

      {/* BUTTONS */}
      <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          )}

          {loading
            ? "Saving..."
            : submitLabel || (assetId ? "Update Record" : "Create Record")}
        </button>
      </div>
    </form>
  );
};

export default AssetForm;