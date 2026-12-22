"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Save,
  Upload,
} from "lucide-react";
import { apiFetch, uploadImage } from "@/lib/api";
import type { AdminUser, Settings } from "@/lib/types";
import { initials } from "@/lib/format";
import { SmartImage } from "@/components/ui/SmartImage";
import { ErrorBanner, PageHeader, SuccessBanner } from "@/components/admin/ui";

type TabKey = "business" | "hero" | "terms" | "account";

const TABS: { key: TabKey; label: string }[] = [
  { key: "business", label: "Business details" },
  { key: "hero", label: "Hero & content" },
  { key: "terms", label: "Quotation terms" },
  { key: "account", label: "Admin account" },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [tab, setTab] = useState<TabKey>("business");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploading, setUploading] = useState(false);

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [account, setAccount] = useState<AdminUser | null>(null);
  const [accountSaving, setAccountSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [accountMessage, setAccountMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSettings(await apiFetch<Settings>("/admin/settings", { auth: true }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (tab !== "account" || account) return;
    apiFetch<{ admin: AdminUser }>("/admin/auth/me", { auth: true })
      .then((data) => setAccount(data.admin))
      .catch((profileError) =>
        setAccountMessage({
          type: "error",
          text: profileError instanceof Error ? profileError.message : "Could not load profile.",
        })
      );
  }, [tab, account]);

  const patch = (values: Partial<Settings>) =>
    setSettings((current) => (current ? { ...current, ...values } : current));

  const patchSocial = (key: keyof Settings["socialLinks"], value: string) =>
    setSettings((current) =>
      current ? { ...current, socialLinks: { ...current.socialLinks, [key]: value } } : current
    );

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await apiFetch<Settings>("/admin/settings", {
        method: "PUT",
        auth: true,
        body: {
          businessName: settings.businessName,
          tagline: settings.tagline,
          phone: settings.phone,
          whatsapp: settings.whatsapp,
          email: settings.email,
          address: settings.address,
          mapEmbedUrl: settings.mapEmbedUrl,
          workingHours: settings.workingHours,
          heroHeading: settings.heroHeading,
          heroSubheading: settings.heroSubheading,
          heroImage: settings.heroImage,
          quotationValidityDays: Number(settings.quotationValidityDays) || 15,
          terms: settings.terms.filter((term) => term.trim()),
          socialLinks: settings.socialLinks,
          footerText: settings.footerText,
        },
      });
      setSettings(updated);
      setSuccess("Website settings saved.");
      window.setTimeout(() => setSuccess(""), 3000);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordMessage(null);
    if (passwords.next.length < 8) {
      setPasswordMessage({ type: "error", text: "New password must be at least 8 characters." });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordMessage({ type: "error", text: "New passwords do not match." });
      return;
    }
    setPasswordSaving(true);
    try {
      await apiFetch("/admin/auth/change-password", {
        method: "POST",
        auth: true,
        body: { currentPassword: passwords.current, newPassword: passwords.next },
      });
      setPasswords({ current: "", next: "", confirm: "" });
      setPasswordMessage({ type: "success", text: "Password updated. Use it the next time you sign in." });
    } catch (passwordError) {
      setPasswordMessage({
        type: "error",
        text: passwordError instanceof Error ? passwordError.message : "Could not change the password.",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!account) return;
    setAccountSaving(true);
    setAccountMessage(null);
    try {
      const data = await apiFetch<{ admin: AdminUser }>("/admin/auth/profile", {
        method: "PATCH",
        auth: true,
        body: { name: account.name, email: account.email, avatar: account.avatar },
      });
      setAccount(data.admin);
      window.dispatchEvent(new CustomEvent("secureview:admin-updated", { detail: data.admin }));
      setAccountMessage({ type: "success", text: "Profile updated." });
    } catch (profileError) {
      setAccountMessage({
        type: "error",
        text: profileError instanceof Error ? profileError.message : "Could not update profile.",
      });
    } finally {
      setAccountSaving(false);
    }
  };

  const uploadAvatar = async (file?: File) => {
    if (!file || !account) return;
    setAvatarUploading(true);
    setAccountMessage(null);
    try {
      const result = await uploadImage(file);
      setAccount({ ...account, avatar: result.url });
    } catch (uploadError) {
      setAccountMessage({
        type: "error",
        text: uploadError instanceof Error ? uploadError.message : "Upload failed.",
      });
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleHeroUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await uploadImage(file);
      patch({ heroImage: result.url });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Website Settings"
        description="Business details, homepage copy, quotation terms and your admin account."
        actions={
          tab !== "account" ? (
            <>
              <button
                type="button"
                onClick={() => void load()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Reload
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving || !settings}
                className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </>
          ) : undefined
        }
      />

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
      {success && <div className="mb-4"><SuccessBanner message={success} /></div>}

      <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === item.key ? "bg-navy text-white" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading || !settings ? (
        <div className="admin-card h-72 animate-pulse bg-slate-100/60" />
      ) : tab === "business" ? (
        <div className="admin-card p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name">
              <input className="admin-input" value={settings.businessName} onChange={(event) => patch({ businessName: event.target.value })} />
            </Field>
            <Field label="Tagline">
              <input className="admin-input" value={settings.tagline} onChange={(event) => patch({ tagline: event.target.value })} />
            </Field>
            <Field label="Phone">
              <input className="admin-input" value={settings.phone} onChange={(event) => patch({ phone: event.target.value })} />
            </Field>
            <Field label="WhatsApp number" hint="Digits with country code, e.g. 919876543210">
              <input className="admin-input" value={settings.whatsapp} onChange={(event) => patch({ whatsapp: event.target.value })} />
            </Field>
            <Field label="Email">
              <input className="admin-input" value={settings.email} onChange={(event) => patch({ email: event.target.value })} />
            </Field>
            <Field label="Working hours">
              <input className="admin-input" value={settings.workingHours} onChange={(event) => patch({ workingHours: event.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Address">
                <textarea rows={2} className="admin-input" value={settings.address} onChange={(event) => patch({ address: event.target.value })} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Google Maps embed URL" hint="Use a Google Maps 'Embed a map' URL ending with output=embed.">
                <input className="admin-input" value={settings.mapEmbedUrl} onChange={(event) => patch({ mapEmbedUrl: event.target.value })} />
              </Field>
            </div>
          </div>

          <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">Social links</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {(["facebook", "instagram", "youtube", "linkedin"] as const).map((network) => (
              <Field key={network} label={network}>
                <input
                  className="admin-input"
                  value={settings.socialLinks?.[network] || ""}
                  onChange={(event) => patchSocial(network, event.target.value)}
                />
              </Field>
            ))}
          </div>
        </div>
      ) : tab === "hero" ? (
        <div className="admin-card p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Hero heading">
              <input className="admin-input" value={settings.heroHeading} onChange={(event) => patch({ heroHeading: event.target.value })} />
            </Field>
            <Field label="Quotation validity (days)">
              <input
                type="number"
                className="admin-input"
                value={settings.quotationValidityDays}
                onChange={(event) => patch({ quotationValidityDays: Number(event.target.value) || 0 })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Hero subheading">
                <textarea rows={2} className="admin-input" value={settings.heroSubheading} onChange={(event) => patch({ heroSubheading: event.target.value })} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <span className="admin-label">Hero image</span>
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex h-20 w-28 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  {settings.heroImage ? (
                    <SmartImage src={settings.heroImage} alt="Hero preview" width={112} height={80} className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-slate-300" />
                  )}
                </div>
                <div className="min-w-[220px] flex-1">
                  <input className="admin-input" value={settings.heroImage} onChange={(event) => patch({ heroImage: event.target.value })} />
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50">
                    {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                    {uploading ? "Uploading…" : "Upload hero image"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => void handleHeroUpload(event.target.files?.[0])} />
                  </label>
                </div>
              </div>
            </div>
            <div className="sm:col-span-2">
              <Field label="Footer text">
                <textarea rows={3} className="admin-input" value={settings.footerText} onChange={(event) => patch({ footerText: event.target.value })} />
              </Field>
            </div>
          </div>
        </div>
      ) : tab === "terms" ? (
        <div className="admin-card p-5 sm:p-6">
          <Field
            label="Quotation terms & conditions"
            hint="One term per line. These appear on every generated quotation PDF."
          >
            <textarea
              rows={12}
              className="admin-input"
              value={(settings.terms || []).join("\n")}
              onChange={(event) => patch({ terms: event.target.value.split("\n") })}
            />
          </Field>
        </div>
      ) : (
        <div className="max-w-xl space-y-4">
          <div className="admin-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-accent-dark">
                <ImageIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800">Admin profile</h2>
                <p className="text-[11px] text-slate-400">Change your email address and profile photo.</p>
              </div>
            </div>

            {accountMessage && (
              <div className="mt-4">
                {accountMessage.type === "success" ? (
                  <SuccessBanner message={accountMessage.text} />
                ) : (
                  <ErrorBanner message={accountMessage.text} />
                )}
              </div>
            )}

            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-50">
                  {account?.avatar ? (
                    <SmartImage
                      src={account.avatar}
                      alt={account.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-bold text-navy">{initials(account?.name)}</span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50">
                    {avatarUploading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Upload className="h-3 w-3" />
                    )}
                    {avatarUploading ? "Uploading…" : "Upload photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(event) => void uploadAvatar(event.target.files?.[0])}
                    />
                  </label>
                  {account?.avatar && (
                    <button
                      type="button"
                      onClick={() => account && setAccount({ ...account, avatar: "" })}
                      className="text-[11px] font-medium text-rose-500 hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              <Field label="Name">
                <input
                  className="admin-input"
                  value={account?.name || ""}
                  onChange={(event) => account && setAccount({ ...account, name: event.target.value })}
                />
              </Field>
              <Field label="Email address">
                <input
                  type="email"
                  className="admin-input"
                  value={account?.email || ""}
                  onChange={(event) => account && setAccount({ ...account, email: event.target.value })}
                  required
                />
              </Field>

              <button type="submit" disabled={accountSaving || !account} className="btn-primary w-full !rounded-lg">
                {accountSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {accountSaving ? "Saving…" : "Save profile"}
              </button>
            </form>
          </div>

          <div className="admin-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-accent-dark">
              <LockKeyhole className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Change admin password</h2>
              <p className="text-[11px] text-slate-400">Use at least 8 characters.</p>
            </div>
          </div>

          {passwordMessage && (
            <div className="mt-4">
              {passwordMessage.type === "success" ? (
                <SuccessBanner message={passwordMessage.text} />
              ) : (
                <ErrorBanner message={passwordMessage.text} />
              )}
            </div>
          )}

          <form onSubmit={changePassword} className="mt-5 space-y-4">
            <Field label="Current password">
              <input
                type={showPassword ? "text" : "password"}
                className="admin-input"
                value={passwords.current}
                onChange={(event) => setPasswords((current) => ({ ...current, current: event.target.value }))}
                required
                autoComplete="current-password"
              />
            </Field>
            <Field label="New password">
              <input
                type={showPassword ? "text" : "password"}
                className="admin-input"
                value={passwords.next}
                onChange={(event) => setPasswords((current) => ({ ...current, next: event.target.value }))}
                required
                autoComplete="new-password"
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type={showPassword ? "text" : "password"}
                className="admin-input"
                value={passwords.confirm}
                onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))}
                required
                autoComplete="new-password"
              />
            </Field>

            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-navy"
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPassword ? "Hide passwords" : "Show passwords"}
            </button>

            <button type="submit" disabled={passwordSaving} className="btn-primary w-full !rounded-lg">
              {passwordSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {passwordSaving ? "Updating…" : "Update password"}
            </button>
          </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="admin-label capitalize">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[10px] text-slate-400">{hint}</span>}
    </label>
  );
}
