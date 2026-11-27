
"use client";

import {
  useEffect,
  useState,
  useCallback,
  useMemo,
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
// HELPERS
// ============================================================

const getPathValue = (object, path) => {
  if (!object || !path) return undefined;

  return path.split(".").reduce(
    (current, key) => current?.[key],
    object
  );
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

    if (field.type === "number" && rawValue !== "") {
      values[field.name] = Number(rawValue);
    } else {
      values[field.name] = rawValue;
    }
  });

  return values;
};

const getInitialMetadata = (fields, metadata) => {
  const values = {};

  fields.forEach((field) => {
    const rawValue =
      metadata?.[field.name] ??
      field.defaultValue ??
      field.value ??
      "";

    if (field.type === "json") {
      values[field.name] =
        typeof rawValue === "string"
          ? rawValue
          : JSON.stringify(rawValue, null, 2);
    } else {
      values[field.name] = rawValue;
    }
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

const normalizeOptions = (options = []) =>
  options.map((option) => {
    if (
      option &&
      typeof option === "object" &&
      !Array.isArray(option)
    ) {
      return {
        label: option.label ?? String(option.value ?? ""),
        value: option.value ?? "",
      };
    }

    return {
      label: String(option),
      value: option,
    };
  });

const isFieldVisible = (field, values) => {
  if (typeof field.showIf === "function") {
    return Boolean(field.showIf(values));
  }

  if (field.dependsOn) {
    const dependentValue = values[field.dependsOn];

    if (field.equals !== undefined) {
      return dependentValue === field.equals;
    }

    if (field.notEquals !== undefined) {
      return dependentValue !== field.notEquals;
    }

    if (field.isTruthy) {
      return Boolean(dependentValue);
    }
  }

  return true;
};

// ============================================================
// IMAGE PREVIEW
// ============================================================

const ImagePreview = ({ file, value, label }) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [imageError, setImageError] = useState(false);

  const existingUrl = getImageUrl(value);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      setImageError(false);
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreviewUrl(objectUrl);
    setImageError(false);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const imageUrl = previewUrl || existingUrl;

  if (!imageUrl || imageError) {
    return (
      <div className="flex h-36 w-36 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-zinc-400">
        <ImageIcon size={28} />
        <span className="mt-2 text-[11px]">
          {imageError
            ? "Unable to display image"
            : "No image selected"}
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
// RELATION FIELD
// Loads records from another asset type.
// ============================================================

const RelationField = ({
  field,
  value,
  disabled,
  onChange,
  inputClasses,
}) => {
  const relation = field.relation || {};

  const {
    assetType,
    labelField = "data.name",
    valueField = "id",
    filters = {},
    sort = {},
  } = relation;

  const {
    assets,
    loading,
    error,
  } = useAssets({
    type: assetType || "all",
    filters,
    sort,
  });

  const options = useMemo(
    () =>
      assets
        .filter((asset) => {
          if (typeof relation.filterRecord === "function") {
            return relation.filterRecord(asset);
          }

          return true;
        })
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
    [assets, valueField, labelField, relation.filterRecord]
  );

  return (
    <div className="space-y-1.5">
      <select
        value={value ?? ""}
        disabled={disabled || loading}
        required={field.required}
        onChange={(event) => {
          const selectedValue = event.target.value;

          if (!selectedValue) {
            onChange("");
            return;
          }

          const selectedAsset = assets.find(
            (asset) =>
              String(getPathValue(asset, valueField)) ===
              String(selectedValue)
          );

          onChange(
            selectedValue,
            selectedAsset || null
          );
        }}
        className={inputClasses}
      >
        <option value="">
          {loading
            ? "Loading options..."
            : `Select ${field.label}`}
        </option>

        {options.map((option) => (
          <option
            key={String(option.value)}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-xs text-red-600">
          Unable to load related records.
        </p>
      )}

      {!loading && !error && options.length === 0 && (
        <p className="text-xs text-amber-600">
          No available records found.
        </p>
      )}
    </div>
  );
};

// ============================================================
// REPEATER FIELD
// ============================================================

const RepeaterField = ({
  field,
  value = [],
  disabled,
  onChange,
  inputClasses,
}) => {
  const items = Array.isArray(value) ? value : [];

  const updateItem = (index, name, newValue) => {
    const updated = [...items];

    updated[index] = {
      ...updated[index],
      [name]: newValue,
    };

    onChange(updated);
  };

  const addItem = () => {
    const newItem = {};

    (field.fields || []).forEach((subField) => {
      newItem[subField.name] =
        subField.defaultValue ??
        (subField.type === "checkbox" ||
        subField.type === "switch"
          ? false
          : "");
    });

    onChange([...items, newItem]);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="rounded-xl border border-zinc-200 bg-zinc-50 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">
              {field.itemLabel || "Item"} {index + 1}
            </span>

            <button
              type="button"
              disabled={disabled}
              onClick={() => removeItem(index)}
              className="rounded p-1 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={15} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(field.fields || []).map((subField) => (
              <div
                key={subField.name}
                className="space-y-1"
              >
                <label className="text-xs font-medium text-zinc-600">
                  {subField.label}
                </label>

                {subField.type === "select" ? (
                  <select
                    value={item[subField.name] ?? ""}
                    disabled={disabled}
                    onChange={(event) =>
                      updateItem(
                        index,
                        subField.name,
                        event.target.value
                      )
                    }
                    className={inputClasses}
                  >
                    <option value="">
                      Select {subField.label}
                    </option>

                    {normalizeOptions(subField.options).map(
                      (option) => (
                        <option
                          key={String(option.value)}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      )
                    )}
                  </select>
                ) : subField.type === "checkbox" ||
                  subField.type === "switch" ? (
                  <input
                    type="checkbox"
                    checked={Boolean(item[subField.name])}
                    disabled={disabled}
                    onChange={(event) =>
                      updateItem(
                        index,
                        subField.name,
                        event.target.checked
                      )
                    }
                  />
                ) : (
                  <input
                    type={subField.type || "text"}
                    value={item[subField.name] ?? ""}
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
                    className={inputClasses}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addItem}
        className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
      >
        <Plus size={15} />
        {field.addLabel || "Add Item"}
      </button>
    </div>
  );
};

// ============================================================
// ASSET FORM
// ============================================================

const AssetForm = ({
  fields = [],
  metadataFields = [],
  initialValues = {},
  assetId = null,
  metadata = {},
  submitLabel,
  cancelLabel = "Cancel",
  onSuccess,
  onCancel,
}) => {
  const {
    createAsset,
    updateAsset,
    loading,
    error,
  } = useAssets();

  const [formData, setFormData] = useState(() =>
    getInitialValues(fields, initialValues)
  );

  const [metadataFormData, setMetadataFormData] = useState(
    () => getInitialMetadata(metadataFields, metadata)
  );

  const [files, setFiles] = useState({});
  const [metadataError, setMetadataError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const initialValuesKey = useMemo(
    () => JSON.stringify(initialValues),
    [initialValues]
  );

  const fieldsKey = useMemo(
    () => JSON.stringify(fields),
    [fields]
  );

  const metadataKey = useMemo(
    () => JSON.stringify(metadata),
    [metadata]
  );

  const metadataFieldsKey = useMemo(
    () => JSON.stringify(metadataFields),
    [metadataFields]
  );

  useEffect(() => {
    setFormData(getInitialValues(fields, initialValues));
    setMetadataFormData(
      getInitialMetadata(metadataFields, metadata)
    );
    setFiles({});
    setMetadataError("");
    setSubmitError("");
  }, [
    assetId,
    fieldsKey,
    initialValuesKey,
    metadataKey,
    metadataFieldsKey,
  ]);

  // ==========================================================
  // STYLES
  // ==========================================================

  const inputClasses =
    "w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500";

  // ==========================================================
  // FIELD HANDLERS
  // ==========================================================

  const handleChange = useCallback((name, value, type) => {
    setFormData((current) => ({
      ...current,
      [name]:
        type === "number" && value !== ""
          ? Number(value)
          : value,
    }));

    setSubmitError("");
  }, []);

  const handleMetadataChange = useCallback(
    (name, value, type) => {
      setMetadataFormData((current) => ({
        ...current,
        [name]:
          type === "number" && value !== ""
            ? Number(value)
            : value,
      }));

      setMetadataError("");
    },
    []
  );

  // ==========================================================
  // FILE HANDLERS
  // ==========================================================

  const handleFileChange = useCallback(
    (name, selectedFiles, multiple = false) => {
      const selected = Array.from(selectedFiles || []);

      setFiles((current) => ({
        ...current,
        [name]: multiple
          ? selected
          : selected.slice(0, 1),
      }));

      setSubmitError("");
    },
    []
  );

  const handleRemoveFile = useCallback(
    (fieldName, fileIndex) => {
      setFiles((current) => ({
        ...current,
        [fieldName]: (current[fieldName] || []).filter(
          (_, index) => index !== fileIndex
        ),
      }));
    },
    []
  );

  // ==========================================================
  // MAIN FIELD RENDERER
  // ==========================================================

  const renderField = (field) => {
    const {
      name,
      label,
      type = "text",
      placeholder,
      required = false,
      options = [],
      disabled = false,
      rows = 4,
      multiple = false,
      accept,
      min,
      max,
      step,
    } = field;

    const value = formData[name] ?? "";
    const selectedFiles = files[name] || [];
    const isDisabled = disabled || loading;

    const resolvedPlaceholder =
      placeholder || `Enter ${String(label || name).toLowerCase()}...`;

    // Hidden fields
    if (type === "hidden") return null;

    // Conditional visibility
    if (!isFieldVisible(field, formData)) return null;

    // IMAGE FIELD
    if (type === "image") {
      const selectedFile = selectedFiles[0] || null;

      return (
        <div className="flex flex-col gap-4 sm:flex-row">
          <ImagePreview
            file={selectedFile}
            value={value}
            label={label}
          />

          <div className="flex-1 space-y-3">
            <label className="relative flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center hover:bg-zinc-100">
              <Upload className="mb-2 h-5 w-5 text-zinc-500" />

              <span className="text-xs font-medium text-zinc-700">
                {selectedFile
                  ? "Choose another image"
                  : "Upload image"}
              </span>

              <span className="mt-1 text-[11px] text-zinc-500">
                Supported image formats
              </span>

              <input
                type="file"
                accept={accept || "image/*"}
                disabled={isDisabled}
                required={required && !value && !selectedFile}
                onChange={(event) => {
                  handleFileChange(
                    name,
                    event.target.files,
                    false
                  );
                  event.target.value = "";
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>

            {selectedFile && (
              <div className="flex items-center justify-between rounded-md border p-2 text-xs">
                <span className="truncate">
                  {selectedFile.name}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemoveFile(name, 0)}
                  disabled={isDisabled}
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    // FILE FIELD
    if (type === "file") {
      return (
        <div className="space-y-3">
          <label className="relative flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center hover:bg-zinc-100">
            <Upload className="mb-2 h-5 w-5 text-zinc-500" />

            <span className="text-xs font-medium text-zinc-700">
              Click to upload
            </span>

            <span className="mt-1 text-[11px] text-zinc-500">
              {multiple
                ? "Select multiple files"
                : "Select a file"}
            </span>

            <input
              type="file"
              accept={accept || "*/*"}
              multiple={multiple}
              disabled={isDisabled}
              required={
                required &&
                !value &&
                selectedFiles.length === 0
              }
              onChange={(event) => {
                handleFileChange(
                  name,
                  event.target.files,
                  multiple
                );
                event.target.value = "";
              }}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>

          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between rounded-md border p-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText size={15} />
                <span className="truncate">{file.name}</span>
              </div>

              <button
                type="button"
                disabled={isDisabled}
                onClick={() => handleRemoveFile(name, index)}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      );
    }

    // RELATION FIELD
    if (type === "relation") {
      return (
        <RelationField
          field={field}
          value={value}
          disabled={isDisabled}
          inputClasses={inputClasses}
          onChange={(selectedValue, selectedAsset) => {
            handleChange(name, selectedValue, type);

            // Optionally copy selected record properties
            // into other form fields.
            if (selectedAsset && field.relation?.populate) {
              const populated = {};

              Object.entries(field.relation.populate).forEach(
                ([targetField, sourcePath]) => {
                  populated[targetField] = getPathValue(
                    selectedAsset,
                    sourcePath
                  );
                }
              );

              setFormData((current) => ({
                ...current,
                [name]: selectedValue,
                ...populated,
              }));
            }
          }}
        />
      );
    }

    // SELECT FIELD
    if (type === "select") {
      return (
        <select
          value={value}
          disabled={isDisabled}
          required={required}
          onChange={(event) =>
            handleChange(name, event.target.value, type)
          }
          className={inputClasses}
        >
          <option value="">
            {placeholder || `Select ${label}`}
          </option>

          {normalizeOptions(options).map((option) => (
            <option
              key={String(option.value)}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    // MULTISELECT FIELD
    if (type === "multiselect") {
      return (
        <select
          multiple
          value={Array.isArray(value) ? value : []}
          disabled={isDisabled}
          required={required}
          onChange={(event) => {
            handleChange(
              name,
              Array.from(
                event.target.selectedOptions,
                (option) => option.value
              ),
              type
            );
          }}
          className={`${inputClasses} min-h-[120px]`}
        >
          {normalizeOptions(options).map((option) => (
            <option
              key={String(option.value)}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    // RADIO FIELD
    if (type === "radio") {
      return (
        <div className="flex flex-wrap gap-4">
          {normalizeOptions(options).map((option) => (
            <label
              key={String(option.value)}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700"
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={String(value) === String(option.value)}
                disabled={isDisabled}
                required={required}
                onChange={() =>
                  handleChange(name, option.value, type)
                }
              />
              {option.label}
            </label>
          ))}
        </div>
      );
    }

    // CHECKBOX FIELD
    if (type === "checkbox") {
      return (
        <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-zinc-700">
          <input
            type="checkbox"
            checked={Boolean(value)}
            disabled={isDisabled}
            required={required}
            onChange={(event) =>
              handleChange(name, event.target.checked, type)
            }
            className="h-4 w-4 rounded border-zinc-300"
          />
          <span>{field.checkboxLabel || label}</span>
        </label>
      );
    }

    // SWITCH FIELD
    if (type === "switch") {
      return (
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={Boolean(value)}
            disabled={isDisabled}
            onChange={(event) =>
              handleChange(name, event.target.checked, type)
            }
            className="peer sr-only"
          />

          <span className="relative h-6 w-11 rounded-full bg-zinc-300 transition peer-checked:bg-zinc-900 peer-focus:ring-2 peer-focus:ring-zinc-400">
            <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
          </span>

          <span className="text-sm text-zinc-700">
            {field.checkboxLabel ||
              (value ? "Enabled" : "Disabled")}
          </span>
        </label>
      );
    }

    // TAGS FIELD
    if (type === "tags") {
      const tags = Array.isArray(value) ? value : [];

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
                  onClick={() =>
                    handleChange(
                      name,
                      tags.filter((_, i) => i !== index),
                      type
                    )
                  }
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>

          <input
            type="text"
            disabled={isDisabled}
            placeholder={field.placeholder || "Type and press Enter"}
            className={inputClasses}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;

              event.preventDefault();

              const newTag = event.currentTarget.value.trim();

              if (
                newTag &&
                !tags.includes(newTag)
              ) {
                handleChange(name, [...tags, newTag], type);
              }

              event.currentTarget.value = "";
            }}
          />
        </div>
      );
    }

    // REPEATER FIELD
    if (type === "repeater") {
      return (
        <RepeaterField
          field={field}
          value={value}
          disabled={isDisabled}
          inputClasses={inputClasses}
          onChange={(newValue) =>
            handleChange(name, newValue, type)
          }
        />
      );
    }

    // TEXTAREA
    if (type === "textarea" || type === "json") {
      return (
        <textarea
          value={value}
          rows={rows}
          placeholder={resolvedPlaceholder}
          disabled={isDisabled}
          required={required}
          onChange={(event) =>
            handleChange(name, event.target.value, type)
          }
          className={`${inputClasses} ${
            type === "json" ? "font-mono" : ""
          }`}
        />
      );
    }

    // STANDARD INPUT TYPES
    const inputTypeMap = {
      datetime: "datetime-local",
    };

    const inputType = inputTypeMap[type] || type;

    return (
      <input
        type={inputType}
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
          handleChange(
            name,
            type === "number" || type === "range"
              ? event.target.value === ""
                ? ""
                : Number(event.target.value)
              : event.target.value,
            type
          )
        }
        className={inputClasses}
      />
    );
  };

  // ==========================================================
  // METADATA FIELD RENDERER
  // ==========================================================

  const renderMetadataField = (field) => {
    const {
      name,
      type = "text",
      options = [],
      placeholder,
      rows = 5,
      min,
      max,
      step,
      disabled = false,
      required = false,
    } = field;

    const value = metadataFormData[name] ?? "";
    const isDisabled = disabled || loading;

    if (type === "json" || type === "textarea") {
      return (
        <textarea
          value={value}
          rows={rows}
          disabled={isDisabled}
          required={required}
          placeholder={placeholder}
          onChange={(event) =>
            handleMetadataChange(
              name,
              event.target.value,
              type
            )
          }
          className={`${inputClasses} font-mono`}
        />
      );
    }

    if (type === "select") {
      return (
        <select
          value={value}
          disabled={isDisabled}
          required={required}
          onChange={(event) =>
            handleMetadataChange(
              name,
              event.target.value,
              type
            )
          }
          className={inputClasses}
        >
          <option value="">Select {field.label}</option>

          {normalizeOptions(options).map((option) => (
            <option
              key={String(option.value)}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    if (type === "checkbox" || type === "switch") {
      return (
        <input
          type="checkbox"
          checked={Boolean(value)}
          disabled={isDisabled}
          onChange={(event) =>
            handleMetadataChange(
              name,
              event.target.checked,
              type
            )
          }
        />
      );
    }

    return (
      <input
        type={type === "datetime" ? "datetime-local" : type}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={isDisabled}
        required={required}
        placeholder={placeholder}
        onChange={(event) =>
          handleMetadataChange(
            name,
            event.target.value,
            type
          )
        }
        className={inputClasses}
      />
    );
  };

  // ==========================================================
  // VALIDATION
  // ==========================================================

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

      if (
        typeof value === "number" &&
        field.min !== undefined &&
        value < field.min
      ) {
        return `${field.label} must be at least ${field.min}.`;
      }

      if (
        typeof value === "number" &&
        field.max !== undefined &&
        value > field.max
      ) {
        return `${field.label} must not exceed ${field.max}.`;
      }

      if (
        typeof value === "string" &&
        field.minLength &&
        value.length < field.minLength
      ) {
        return `${field.label} must contain at least ${field.minLength} characters.`;
      }

      if (
        typeof value === "string" &&
        field.maxLength &&
        value.length > field.maxLength
      ) {
        return `${field.label} must not exceed ${field.maxLength} characters.`;
      }

      if (
        field.pattern &&
        typeof value === "string" &&
        value !== "" &&
        !new RegExp(field.pattern).test(value)
      ) {
        return field.patternMessage ||
          `${field.label} has an invalid format.`;
      }

      if (typeof field.validate === "function") {
        const validationMessage = field.validate(
          value,
          formData
        );

        if (validationMessage) return validationMessage;
      }
    }

    return null;
  };

  // ==========================================================
  // SUBMIT HANDLER
  // ==========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMetadataError("");
    setSubmitError("");

    const validationMessage = validateForm();

    if (validationMessage) {
      setSubmitError(validationMessage);
      return;
    }

    try {
      const parsedMetadata = {};

      for (const field of metadataFields) {
        const value = metadataFormData[field.name];

        if (field.type === "json") {
          try {
            parsedMetadata[field.name] = JSON.parse(
              value || "null"
            );
          } catch {
            setMetadataError(
              `Invalid JSON in "${field.label}".`
            );
            return;
          }
        } else {
          parsedMetadata[field.name] = value;
        }
      }

      const payload = {
        ...metadata,
        ...parsedMetadata,
        data: {
          ...formData,
        },
      };

      const formDataToSend = new FormData();

      formDataToSend.append(
        "data",
        JSON.stringify(payload)
      );

      Object.entries(files).forEach(
        ([fieldName, selectedFiles]) => {
          if (!selectedFiles?.length) return;

          selectedFiles.forEach((file) => {
            formDataToSend.append(fieldName, file);
          });
        }
      );

      const result = !assetId
        ? await createAsset(formDataToSend)
        : await updateAsset(assetId, formDataToSend);

      if (typeof onSuccess === "function") {
        await onSuccess(result);
      }
    } catch (err) {
      console.error("Form submission failed:", err);

      setSubmitError(
        err?.response?.data?.error ||
        err?.message ||
        "Something went wrong while saving."
      );
    }
  };

  // ==========================================================
  // FORM UI
  // ==========================================================

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {(error || submitError) && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

          <span>
            {submitError ||
              error?.response?.data?.error ||
              error?.message ||
              "Something went wrong while saving."}
          </span>
        </div>
      )}

      {/* MAIN FIELDS */}

      {fields
        .filter((field) => field.type === "hidden")
        .map((field) => (
          <input
            key={field.name}
            type="hidden"
            name={field.name}
            value={formData[field.name] ?? ""}
          />
        ))}

      {fields
        .filter((field) => field.type !== "hidden")
        .filter((field) => isFieldVisible(field, formData))
        .map((field) => (
          <div
            key={field.name}
            className={`space-y-1.5 ${
              field.fullWidth === false
                ? "sm:col-span-1"
                : ""
            }`}
          >
            {field.type !== "checkbox" &&
              field.type !== "switch" && (
                <label className="block text-xs font-semibold text-zinc-700">
                  {field.label}

                  {field.required && (
                    <span className="ml-0.5 text-red-500">
                      *
                    </span>
                  )}
                </label>
              )}

            {renderField(field)}

            {field.description && (
              <p className="text-xs text-zinc-500">
                {field.description}
              </p>
            )}
          </div>
        ))}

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
            <div key={field.name} className="space-y-1.5">
              {field.type !== "checkbox" &&
                field.type !== "switch" && (
                  <label className="block text-xs font-semibold text-zinc-700">
                    {field.label}

                    {field.required && (
                      <span className="ml-0.5 text-red-500">
                        *
                      </span>
                    )}
                  </label>
                )}

              {renderMetadataField(field)}

              {field.description && (
                <p className="text-xs text-zinc-500">
                  {field.description}
                </p>
              )}
            </div>
          ))}

          {metadataError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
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
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          )}

          {loading
            ? "Saving..."
            : submitLabel ||
              (assetId ? "Update Record" : "Create Record")}
        </button>
      </div>
    </form>
  );
};

export default AssetForm;
