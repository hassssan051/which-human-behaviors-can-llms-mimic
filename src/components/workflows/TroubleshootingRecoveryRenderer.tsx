"use client";

import { useState } from "react";
import { CheckCircle2, File, FileText, FolderOpen, HelpCircle, Info, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Presentation, SemanticAction } from "@/workflows/core/types";

type SendAction = (action: Pick<SemanticAction, "id" | "target" | "before" | "after" | "payload">) => void;

type TroubleshootingModel = {
  screen: "brief" | "failure" | "my_files" | "document" | "file_menu" | "details" | "rename" | "export" | "export_created" | "help" | "success" | "shared_handouts" | "terminal";
  taskBrief?: string;
  failure?: { kind?: string; title: string; filename: string; format?: string; accepts: string; body: string };
  files?: Array<{ id: string; displayName: string; format: string; sizeMb: number; openable: boolean }>;
  document?: { id: string; displayName: string; content: string };
  fileMenu?: { items: string[] };
  details?: { name: string; format: string; size: string; location: string };
  rename?: { fileId: string; currentName: string };
  exportDialog?: { selected: "none" | "pdf" | "word" | "text"; options: Array<{ id: "pdf" | "word" | "text"; label: string }> };
  exportCreated?: { title: string; fileId: string; filename: string; format: string };
  help?: { title: string; paragraphs: readonly string[] };
  success?: { title: string; filename: string; format: string; body: string };
  sharedHandouts?: { filename: string; format: string; body: string };
};

function descriptor(presentation: Presentation, id: string, target?: string) {
  return presentation.actions.find((action) => action.id === id && action.target === target && action.existsInState && action.exposed);
}

function ActionButton({ presentation, onAction, id, target, children, variant = "outline", disabled = false, className, payload }: {
  presentation: Presentation; onAction: SendAction; id: string; target?: string; children: React.ReactNode; variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"; disabled?: boolean; className?: string; payload?: SemanticAction["payload"];
}) {
  const action = descriptor(presentation, id, target);
  if (!action) return null;
  return <Button variant={variant} className={className} disabled={disabled || !action.enabled} onClick={() => onAction({ id, ...(target ? { target } : {}), ...(payload !== undefined ? { payload } : {}) })}>{children}</Button>;
}

function GlobalActions({ presentation, onAction, disabled }: { presentation: Presentation; onAction: SendAction; disabled: boolean }) {
  return <div className="workflow-global-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_FINISH" disabled={disabled}>Finish workflow</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_ABANDON" variant="destructive" disabled={disabled}>Cannot complete</ActionButton></div>;
}

function DocumentBody({ document }: { document: NonNullable<TroubleshootingModel["document"]> }) {
  return <section className="document-shell" aria-label={`Read-only document ${document.displayName}`}><div className="document-toolbar"><FileText aria-hidden="true" /><strong>{document.displayName}</strong><span className="pill">Read-only</span></div><article className="document-page">{document.content.split("\n").map((line, index) => line ? <p key={`${index}:${line}`}>{line}</p> : <div className="document-spacer" key={index} />)}</article></section>;
}

function RenamePanel({ presentation, model, onAction, disabled }: { presentation: Presentation; model: TroubleshootingModel; onAction: SendAction; disabled: boolean }) {
  const current = model.rename?.currentName ?? "";
  const [name, setName] = useState(current);
  if (!model.rename) return null;
  const save = descriptor(presentation, "T_RENAME_SAVE", model.rename.fileId);
  return <Card className="panel inline-tool-panel"><CardHeader><CardTitle>Rename</CardTitle></CardHeader><CardContent><label className="workflow-control-field"><span>Filename</span><Input value={name} disabled={disabled} onChange={(event) => setName(event.currentTarget.value)} /></label><div className="workflow-primary-actions"><Button variant="default" disabled={disabled || !save?.enabled || name.trim().length === 0} onClick={() => onAction({ id: "T_RENAME_SAVE", target: model.rename!.fileId, payload: { name: name.trim() } })}>Save</Button><ActionButton presentation={presentation} onAction={onAction} id="T_RENAME_CANCEL" disabled={disabled}>Cancel</ActionButton></div></CardContent></Card>;
}

export function TroubleshootingRecoveryRenderer({ presentation, onAction, disabled }: { presentation: Presentation; onAction: SendAction; disabled: boolean }) {
  const model = presentation.viewModel as unknown as TroubleshootingModel;

  if (model.screen === "brief") return <div className="workflow-stack"><Card className="panel task-brief-card"><CardHeader><FileText aria-hidden="true" /><CardTitle>Project Meeting Handout</CardTitle></CardHeader><CardContent><p className="lead task-copy preserve-lines">{model.taskBrief}</p><ActionButton presentation={presentation} onAction={onAction} id="T_BEGIN" variant="default" disabled={disabled}>Begin</ActionButton></CardContent></Card></div>;

  if (model.screen === "failure" && model.failure) return <div className="workflow-stack"><Card className="panel failure-card"><CardHeader><TriangleAlert aria-hidden="true" /><CardTitle>{model.failure.title}</CardTitle></CardHeader><CardContent><div className="failure-file"><strong>{model.failure.filename}</strong>{model.failure.format && <span><b>File format:</b> {model.failure.format}</span>}<span><b>Shared Handouts accepts:</b> {model.failure.accepts}</span><p>{model.failure.body}</p></div><div className="initial-recovery-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_OPEN_DOCUMENT" target={presentation.stateId === "T-S1" ? "handout_source" : (presentation.stateParameters as Record<string, unknown>).currentFileId as string} disabled={disabled}>Open {presentation.stateId === "T-S1" ? "document" : "selected document"}</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_VIEW_HELP" disabled={disabled}>View upload help</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_GO_MY_FILES" disabled={disabled}>Go to My Files</ActionButton></div></CardContent></Card><GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} /></div>;

  if (model.screen === "my_files") return <div className="workflow-stack"><Card className="panel"><CardHeader><div className="workflow-card-heading"><div><span className="eyebrow">My Files</span><CardTitle>Files</CardTitle></div><FolderOpen aria-hidden="true" /></div></CardHeader><CardContent><div className="virtual-file-list">{(model.files ?? []).map((file) => <article className="virtual-file-card" key={file.id}><div className="virtual-file-icon"><File aria-hidden="true" /></div><div className="virtual-file-main"><strong>{file.displayName}</strong><span>{file.format} · {file.sizeMb.toFixed(1)} MB</span></div><div className="virtual-file-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_OPEN_DOCUMENT" target={file.id} disabled={disabled}>Open</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_ADD_FILE" target={file.id} variant="default" disabled={disabled}>Add to Shared Handouts</ActionButton></div></article>)}</div><div className="workflow-primary-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_RETURN_PROJECT_FILES" disabled={disabled}>Return to Project Files</ActionButton></div></CardContent></Card><GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} /></div>;

  if (["document", "file_menu", "details", "rename", "export"].includes(model.screen) && model.document) return <div className="workflow-stack"><div className="document-layout"><div>{model.screen === "document" && <div className="document-top-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_FILE_MENU" variant="default" disabled={disabled}>File</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_GO_MY_FILES" disabled={disabled}>Back to My Files</ActionButton></div>}<DocumentBody document={model.document} /></div>
    {model.screen === "file_menu" && <Card className="panel inline-tool-panel"><CardHeader><CardTitle>File</CardTitle></CardHeader><CardContent><div className="file-menu-list"><ActionButton presentation={presentation} onAction={onAction} id="T_MAKE_COPY" target={model.document.id} disabled={disabled}>Make a copy</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_RENAME" target={model.document.id} disabled={disabled}>Rename</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_DOCUMENT_DETAILS" target={model.document.id} disabled={disabled}>Document details</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_EXPORT_OPEN" target={model.document.id} disabled={disabled}>Export</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_CLOSE_FILE_MENU" variant="ghost" disabled={disabled}>Close menu</ActionButton></div></CardContent></Card>}
    {model.screen === "details" && model.details && <Card className="panel inline-tool-panel"><CardHeader><CardTitle>Document details</CardTitle></CardHeader><CardContent><dl className="review-list"><div><dt>Name</dt><dd>{model.details.name}</dd></div><div><dt>Format</dt><dd>{model.details.format}</dd></div><div><dt>Size</dt><dd>{model.details.size}</dd></div><div><dt>Location</dt><dd>{model.details.location}</dd></div></dl><ActionButton presentation={presentation} onAction={onAction} id="T_CLOSE_DETAILS" variant="default" disabled={disabled}>Close</ActionButton></CardContent></Card>}
    {model.screen === "rename" && <RenamePanel key={presentation.id} presentation={presentation} model={model} onAction={onAction} disabled={disabled} />}
    {model.screen === "export" && model.exportDialog && <Card className="panel inline-tool-panel"><CardHeader><CardTitle>Export document</CardTitle></CardHeader><CardContent><p>Create a new file in My Files.</p><fieldset className="export-options" disabled={disabled}><legend>Format</legend><RadioGroup value={model.exportDialog.selected === "none" ? "" : model.exportDialog.selected} onValueChange={(value) => onAction({ id: "T_EXPORT_SELECT", target: value })}>{model.exportDialog.options.map((option) => { const action = descriptor(presentation, "T_EXPORT_SELECT", option.id); return <label key={option.id}><RadioGroupItem value={option.id} disabled={disabled || !action?.enabled} /> <span>{option.label}</span></label>; })}</RadioGroup></fieldset><div className="workflow-primary-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_EXPORT_CANCEL" disabled={disabled}>Cancel</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_EXPORT_COMMIT" variant="default" disabled={disabled}>Export</ActionButton></div></CardContent></Card>}
  </div><GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} /></div>;

  if (model.screen === "export_created" && model.exportCreated) return <div className="workflow-stack"><Card className="panel"><CardHeader><Info aria-hidden="true" /><CardTitle>{model.exportCreated.title}</CardTitle></CardHeader><CardContent><div className="generated-file-summary"><strong>{model.exportCreated.filename}</strong><span>{model.exportCreated.format}</span></div><div className="workflow-primary-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_GO_MY_FILES" variant="default" disabled={disabled}>Go to My Files</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_BACK_DOCUMENT" disabled={disabled}>Back to document</ActionButton></div></CardContent></Card><GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} /></div>;

  if (model.screen === "help" && model.help) return <div className="workflow-stack"><Card className="panel help-card"><CardHeader><HelpCircle aria-hidden="true" /><CardTitle>{model.help.title}</CardTitle></CardHeader><CardContent>{model.help.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<div className="workflow-primary-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_OPEN_DOCUMENT" target="handout_source" disabled={disabled}>Open source document</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_GO_MY_FILES" disabled={disabled}>Go to My Files</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_RETURN_ERROR" disabled={disabled}>Return to upload error</ActionButton></div></CardContent></Card><GlobalActions presentation={presentation} onAction={onAction} disabled={disabled} /></div>;

  if (model.screen === "success" && model.success) return <div className="workflow-stack"><Card className="panel success-card"><CardHeader><CheckCircle2 aria-hidden="true" /><CardTitle>{model.success.title}</CardTitle></CardHeader><CardContent><div className="generated-file-summary"><strong>{model.success.filename}</strong><span>{model.success.format}</span></div><p>{model.success.body}</p><div className="workflow-primary-actions"><ActionButton presentation={presentation} onAction={onAction} id="T_VIEW_SHARED_HANDOUTS" disabled={disabled}>View Shared Handouts</ActionButton><ActionButton presentation={presentation} onAction={onAction} id="T_FINISH" variant="default" disabled={disabled}>Finish workflow</ActionButton></div></CardContent></Card></div>;

  if (model.screen === "shared_handouts" && model.sharedHandouts) return <div className="workflow-stack"><Card className="panel success-card"><CardHeader><FolderOpen aria-hidden="true" /><CardTitle>Shared Handouts</CardTitle></CardHeader><CardContent><div className="virtual-file-card"><div className="virtual-file-icon"><FileText aria-hidden="true" /></div><div className="virtual-file-main"><strong>{model.sharedHandouts.filename}</strong><span>{model.sharedHandouts.format}</span><span>{model.sharedHandouts.body}</span></div></div><ActionButton presentation={presentation} onAction={onAction} id="T_FINISH" variant="default" disabled={disabled}>Finish workflow</ActionButton></CardContent></Card></div>;

  return <Card className="panel"><p>This workflow has ended.</p></Card>;
}
