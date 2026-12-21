"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createCertificationAction,
  createEducationAction,
  deleteCertificationAction,
  deleteEducationAction,
  updateCertificationAction,
  updateEducationAction,
} from "@/features/experience/actions";
import {
  type CertificationRow,
  type EducationRow,
  formatRecordPeriod,
} from "@/types/domain";

const inputCls =
  "w-full border border-border-subtle bg-bg-primary px-3 py-2 text-xs text-text-primary placeholder:text-text-secondary/50 focus:border-accent-lime focus:outline-none";

interface EducationManagerClientProps {
  initialEducation: EducationRow[];
  initialCertifications: CertificationRow[];
}

export function EducationManagerClient({
  initialEducation,
  initialCertifications,
}: EducationManagerClientProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // Education state
  const [editEduId, setEditEduId] = useState<string | null>(null);
  const [institution, setInstitution] = useState("");
  const [degree, setDegree] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [eduLocation, setEduLocation] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduStart, setEduStart] = useState("");
  const [eduEnd, setEduEnd] = useState("");
  const [eduSummary, setEduSummary] = useState("");
  const [eduPublished, setEduPublished] = useState(true);
  const [eduOrder, setEduOrder] = useState<number>(initialEducation.length + 1);

  // Certification state
  const [editCertId, setEditCertId] = useState<string | null>(null);
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certPeriod, setCertPeriod] = useState("");
  const [certDate, setCertDate] = useState("");
  const [certCredentialId, setCertCredentialId] = useState("");
  const [certUrl, setCertUrl] = useState("");
  const [certPublished, setCertPublished] = useState(true);
  const [certOrder, setCertOrder] = useState<number>(initialCertifications.length + 1);

  function resetEdu() {
    setEditEduId(null);
    setInstitution("");
    setDegree("");
    setFieldOfStudy("");
    setEduLocation("");
    setEduPeriod("");
    setEduStart("");
    setEduEnd("");
    setEduSummary("");
    setEduPublished(true);
    setEduOrder(initialEducation.length + 1);
  }

  function startEditEdu(row: EducationRow) {
    setEditEduId(row.id);
    setInstitution(row.institution);
    setDegree(row.degree);
    setFieldOfStudy(row.field_of_study ?? "");
    setEduLocation(row.location ?? "");
    setEduPeriod(row.display_period ?? "");
    setEduStart(row.start_date ?? "");
    setEduEnd(row.end_date ?? "");
    setEduSummary(row.summary ?? "");
    setEduPublished(row.is_published);
    setEduOrder(row.sort_order);
  }

  async function handleSaveEdu(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      institution,
      degree,
      fieldOfStudy,
      location: eduLocation,
      displayPeriod: eduPeriod,
      startDate: eduStart,
      endDate: eduEnd,
      summary: eduSummary,
      isPublished: eduPublished,
      sortOrder: eduOrder,
    };

    const res = editEduId
      ? await updateEducationAction(editEduId, payload)
      : await createEducationAction(payload);

    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save education.");
      return;
    }
    toast.success(res.message ?? "Saved.");
    resetEdu();
    router.refresh();
  }

  async function handleDeleteEdu(row: EducationRow) {
    if (!window.confirm(`Delete education record "${row.degree}"?`)) return;
    setBusy(true);
    const res = await deleteEducationAction(row.id);
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    toast.success("Education deleted.");
    if (editEduId === row.id) resetEdu();
    router.refresh();
  }

  function resetCert() {
    setEditCertId(null);
    setCertTitle("");
    setCertIssuer("");
    setCertPeriod("");
    setCertDate("");
    setCertCredentialId("");
    setCertUrl("");
    setCertPublished(true);
    setCertOrder(initialCertifications.length + 1);
  }

  function startEditCert(row: CertificationRow) {
    setEditCertId(row.id);
    setCertTitle(row.title);
    setCertIssuer(row.issuer);
    setCertPeriod(row.display_period ?? "");
    setCertDate(row.issue_date ?? "");
    setCertCredentialId(row.credential_id ?? "");
    setCertUrl(row.credential_url ?? "");
    setCertPublished(row.is_published);
    setCertOrder(row.sort_order);
  }

  async function handleSaveCert(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      title: certTitle,
      issuer: certIssuer,
      displayPeriod: certPeriod,
      issueDate: certDate,
      credentialId: certCredentialId,
      credentialUrl: certUrl,
      isPublished: certPublished,
      sortOrder: certOrder,
    };

    const res = editCertId
      ? await updateCertificationAction(editCertId, payload)
      : await createCertificationAction(payload);

    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Failed to save certification.");
      return;
    }
    toast.success(res.message ?? "Saved.");
    resetCert();
    router.refresh();
  }

  async function handleDeleteCert(row: CertificationRow) {
    if (!window.confirm(`Delete certification "${row.title}"?`)) return;
    setBusy(true);
    const res = await deleteCertificationAction(row.id);
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error ?? "Delete failed.");
      return;
    }
    toast.success("Certification deleted.");
    if (editCertId === row.id) resetCert();
    router.refresh();
  }

  return (
    <div className="space-y-12">
      {/* Section 1: Education */}
      <section className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <form
          onSubmit={handleSaveEdu}
          className="space-y-4 border border-border-subtle bg-bg-secondary p-6 xl:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              {editEduId ? "Edit Education" : "Add Education"}
            </h2>
            {editEduId ? (
              <button
                type="button"
                onClick={resetEdu}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-text-secondary hover:text-text-primary"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="edu-inst" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Institution *
              </label>
              <input
                id="edu-inst"
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="edu-deg" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Degree *
              </label>
              <input
                id="edu-deg"
                type="text"
                required
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="edu-field" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Field of Study
              </label>
              <input
                id="edu-field"
                type="text"
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="edu-loc" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Location
              </label>
              <input
                id="edu-loc"
                type="text"
                value={eduLocation}
                onChange={(e) => setEduLocation(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="edu-period" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Display Period
              </label>
              <input
                id="edu-period"
                type="text"
                value={eduPeriod}
                onChange={(e) => setEduPeriod(e.target.value)}
                placeholder="e.g. 2021–2025"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="edu-start" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Start Date
              </label>
              <input
                id="edu-start"
                type="date"
                value={eduStart}
                onChange={(e) => setEduStart(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="edu-end" className="mb-1 block font-mono text-[11px] text-text-secondary">
                End Date
              </label>
              <input
                id="edu-end"
                type="date"
                value={eduEnd}
                onChange={(e) => setEduEnd(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="edu-summary" className="mb-1 block font-mono text-[11px] text-text-secondary">
              Summary
            </label>
            <textarea
              id="edu-summary"
              rows={3}
              value={eduSummary}
              onChange={(e) => setEduSummary(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
              <input
                type="checkbox"
                checked={eduPublished}
                onChange={(e) => setEduPublished(e.target.checked)}
                className="h-4 w-4 accent-accent-lime"
              />
              <span>Published</span>
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="edu-order" className="font-mono text-[11px] text-text-secondary">
                Order
              </label>
              <input
                id="edu-order"
                type="number"
                min={0}
                value={eduOrder}
                onChange={(e) => setEduOrder(Number(e.target.value) || 0)}
                className="w-20 border border-border-subtle bg-bg-primary px-2 py-1 text-xs"
              />
            </div>
          </div>

          <Button type="submit" size="sm" disabled={busy}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{editEduId ? "Update Education" : "Add Education"}</span>
          </Button>
        </form>

        <div className="space-y-4 xl:col-span-7">
          {initialEducation.map((row) => (
            <article key={row.id} className="border border-border-subtle bg-bg-secondary p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase text-accent-lime">
                    {formatRecordPeriod(row)} · {row.is_published ? "Public" : "Hidden"}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-text-primary">
                    {row.degree}
                  </h3>
                  <p className="font-mono text-xs text-accent-muted">
                    {row.institution}
                    {row.location ? ` · ${row.location}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    title="Edit education"
                    onClick={() => startEditEdu(row)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="icon"
                    title="Delete education"
                    disabled={busy}
                    onClick={() => handleDeleteEdu(row)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              {row.summary ? (
                <p className="mt-3 text-sm text-text-secondary">{row.summary}</p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: Certifications */}
      <section className="grid grid-cols-1 gap-8 border-t border-border-subtle pt-10 xl:grid-cols-12">
        <form
          onSubmit={handleSaveCert}
          className="space-y-4 border border-border-subtle bg-bg-secondary p-6 xl:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              {editCertId ? "Edit Certification" : "Add Certification"}
            </h2>
            {editCertId ? (
              <button
                type="button"
                onClick={resetCert}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-text-secondary hover:text-text-primary"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cert-title" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Title *
              </label>
              <input
                id="cert-title"
                type="text"
                required
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="cert-issuer" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Issuing Organization *
              </label>
              <input
                id="cert-issuer"
                type="text"
                required
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cert-period" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Display Period
              </label>
              <input
                id="cert-period"
                type="text"
                value={certPeriod}
                onChange={(e) => setCertPeriod(e.target.value)}
                placeholder="e.g. Dec 2025"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="cert-date" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Issue Date
              </label>
              <input
                id="cert-date"
                type="date"
                value={certDate}
                onChange={(e) => setCertDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cert-cid" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Credential ID
              </label>
              <input
                id="cert-cid"
                type="text"
                value={certCredentialId}
                onChange={(e) => setCertCredentialId(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="cert-url" className="mb-1 block font-mono text-[11px] text-text-secondary">
                Verification URL
              </label>
              <input
                id="cert-url"
                type="url"
                value={certUrl}
                onChange={(e) => setCertUrl(e.target.value)}
                placeholder="https://..."
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
              <input
                type="checkbox"
                checked={certPublished}
                onChange={(e) => setCertPublished(e.target.checked)}
                className="h-4 w-4 accent-accent-lime"
              />
              <span>Published</span>
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="cert-order" className="font-mono text-[11px] text-text-secondary">
                Order
              </label>
              <input
                id="cert-order"
                type="number"
                min={0}
                value={certOrder}
                onChange={(e) => setCertOrder(Number(e.target.value) || 0)}
                className="w-20 border border-border-subtle bg-bg-primary px-2 py-1 text-xs"
              />
            </div>
          </div>

          <Button type="submit" size="sm" disabled={busy}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{editCertId ? "Update Certification" : "Add Certification"}</span>
          </Button>
        </form>

        <div className="space-y-4 xl:col-span-7">
          {initialCertifications.length === 0 ? (
            <div className="border border-border-subtle bg-bg-secondary p-8 text-center font-mono text-xs text-text-secondary">
              No certifications added yet. Add verified credentials using the form.
            </div>
          ) : (
            initialCertifications.map((cert) => (
              <article key={cert.id} className="border border-border-subtle bg-bg-secondary p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase text-accent-lime">
                      {cert.display_period ?? cert.issue_date ?? "Credential"} ·{" "}
                      {cert.is_published ? "Public" : "Hidden"}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-text-primary">
                      {cert.title}
                    </h3>
                    <p className="font-mono text-xs text-text-secondary">
                      {cert.issuer}
                      {cert.credential_id ? ` · ID: ${cert.credential_id}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      title="Edit certification"
                      onClick={() => startEditCert(cert)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="icon"
                      title="Delete certification"
                      disabled={busy}
                      onClick={() => handleDeleteCert(cert)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}