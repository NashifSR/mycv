/* ============================================================
   SHARED PROFILE ROW COMPONENT
   Used by: (main)/saasportal/profile, (userProfile)/profile
============================================================ */

const ProfileRow = ({ icon, label, value, mono = false }) => {
  return (
    <div className="flex flex-col gap-1.5 px-6 py-3.5 sm:flex-row sm:items-center">
      <div className="flex w-52 shrink-0 items-center gap-2 text-xs font-medium text-brand-muted">
        {icon && <span className="text-brand-muted/70">{icon}</span>}
        <span>{label}</span>
      </div>

      <div
        className={`break-all text-xs font-medium text-brand-dark ${
          mono ? "font-mono text-brand-muted" : ""
        }`}
      >
        {value || <span className="text-brand-muted/50">—</span>}
      </div>
    </div>
  );
};

export default ProfileRow;
