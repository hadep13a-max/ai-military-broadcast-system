import {
  Activity,
  Archive,
  AudioLines,
  Bell,
  BookOpenText,
  CalendarClock,
  CalendarPlus,
  Check,
  CircleHelp,
  FileAudio,
  FileText,
  Headphones,
  LayoutDashboard,
  LockKeyhole,
  Mic2,
  Pause,
  Play,
  Plus,
  Radio,
  RadioTower,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Volume2,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  editBroadcastText,
  prepareOfflineEngine,
  type EditorialMode,
} from "@/lib/offline-ai";

type WorkspaceSection = "home" | "editor" | "studio" | "library" | "management" | "radio" | "settings" | "help";

type Draft = {
  id: string;
  title: string;
  text: string;
  status: string;
  updatedAt: string;
};

type ScheduleEntry = {
  id: string;
  title: string;
  time: string;
  zone: string;
  status: string;
};

type NavItem = {
  id: WorkspaceSection;
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { id: "home", label: "Trang chủ", icon: LayoutDashboard },
  { id: "editor", label: "Soạn thảo", icon: FileText },
  { id: "studio", label: "Soạn & Dựng", icon: AudioLines },
  { id: "library", label: "Kho tư liệu", icon: Archive },
  { id: "management", label: "Quản lý", icon: CalendarClock },
  { id: "radio", label: "Radio Online", icon: Radio },
  { id: "settings", label: "Cài đặt", icon: Settings2 },
];

const starterText =
  "Thông báo: Lịch phát thanh nội bộ hôm nay bắt đầu lúc 07 giờ 30 phút. Đề nghị các bộ phận theo dõi thông tin, kiểm tra thiết bị thu thanh và phối hợp thực hiện nhiệm vụ theo kế hoạch đã được phê duyệt.";

const starterDrafts: Draft[] = [
  {
    id: "draft-1",
    title: "Thông báo lịch phát thanh",
    text: starterText,
    status: "Bản nháp",
    updatedAt: "08:10",
  },
  {
    id: "draft-2",
    title: "Lịch sinh hoạt đơn vị",
    text: "Thông báo: Buổi sinh hoạt đơn vị được tổ chức theo kế hoạch trong tuần. Các bộ phận chủ động rà soát nội dung và chuẩn bị trước giờ bắt đầu.",
    status: "Chờ duyệt",
    updatedAt: "Hôm qua",
  },
  {
    id: "draft-3",
    title: "Bảo dưỡng thiết bị thu thanh",
    text: "Đề nghị kiểm tra nguồn điện, đường truyền và thiết bị thu thanh tại các khu vực trước ca phát tiếp theo.",
    status: "Đã duyệt",
    updatedAt: "Hôm qua",
  },
];

const starterSchedule: ScheduleEntry[] = [
  {
    id: "schedule-1",
    title: "Thông báo lịch phát thanh",
    time: "07:30 · Hôm nay",
    zone: "Toàn đơn vị",
    status: "Bản xem trước",
  },
  {
    id: "schedule-2",
    title: "Nhắc lịch sinh hoạt",
    time: "16:45 · Hôm nay",
    zone: "Khu làm việc",
    status: "Bản xem trước",
  },
];

const pageDetails: Record<WorkspaceSection, { title: string; eyebrow: string; description: string }> = {
  home: {
    title: "Tổng quan phát thanh",
    eyebrow: "TRUNG TÂM ĐIỀU HÀNH",
    description: "Bảng theo dõi bản tin, lịch phát và trạng thái phiên làm việc.",
  },
  editor: {
    title: "Soạn thảo bản tin",
    eyebrow: "BIÊN TẬP NỘI DUNG",
    description: "Chuẩn bị nội dung ngắn gọn, rõ ràng trước khi duyệt phát.",
  },
  studio: {
    title: "Phòng dựng âm thanh",
    eyebrow: "GIỌNG ĐỌC NGOẠI TUYẾN",
    description: "Nghe thử bằng giọng đọc đã cài trên thiết bị này.",
  },
  library: {
    title: "Kho tư liệu",
    eyebrow: "BẢN TIN TRONG PHIÊN",
    description: "Tìm và mở lại nội dung mẫu hoặc bản nháp vừa lưu.",
  },
  management: {
    title: "Lịch phát",
    eyebrow: "QUẢN LÝ PHÁT THANH",
    description: "Sắp xếp các mục phát trong phiên xem trước này.",
  },
  radio: {
    title: "Trạng thái đài phát",
    eyebrow: "KẾT NỐI THIẾT BỊ",
    description: "Theo dõi kết nối tại chỗ trước khi phát thanh.",
  },
  settings: {
    title: "Thiết lập tại chỗ",
    eyebrow: "TÙY CHỌN PHIÊN LÀM VIỆC",
    description: "Trạng thái mô hình AI và giọng đọc ngoại tuyến trên thiết bị.",
  },
  help: {
    title: "Thông tin hệ thống",
    eyebrow: "HỖ TRỢ VẬN HÀNH",
    description: "Tình trạng phiên làm việc hiện tại.",
  },
};

function estimateDuration(text: string) {
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(wordCount / 135));
  return { wordCount, minutes };
}

function normalizeText(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/[\t ]+/g, " ").trim())
    .join("\n")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\n{3,}/g, "\n\n");
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1 text-xs font-semibold text-amber">{eyebrow}</p>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

function StatusMark({ label, tone = "positive" }: { label: string; tone?: "positive" | "muted" | "amber" }) {
  const colorClass =
    tone === "positive" ? "bg-positive" : tone === "amber" ? "bg-amber" : "bg-muted-foreground";
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
      <span className={`size-2 rounded-full ${colorClass}`} aria-hidden="true" />
      {label}
    </span>
  );
}

function Workbench() {
  const [section, setSection] = useState<WorkspaceSection>("editor");
  const [title, setTitle] = useState("Thông báo lịch phát thanh nội bộ");
  const [script, setScript] = useState(starterText);
  const [drafts, setDrafts] = useState(starterDrafts);
  const [schedules, setSchedules] = useState(starterSchedule);
  const [search, setSearch] = useState("");
  const [modelState, setModelState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [modelProgress, setModelProgress] = useState(0);
  const [modelNote, setModelNote] = useState("");
  const [webGpuAvailable, setWebGpuAvailable] = useState(false);
  const [editorialMode, setEditorialMode] = useState<EditorialMode>("polish");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [aiError, setAiError] = useState("");
  const [localVoices, setLocalVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [notice, setNotice] = useState("");
  const [scheduleFormOpen, setScheduleFormOpen] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState("");
  const [scheduleAt, setScheduleAt] = useState("");
  const [scheduleZone, setScheduleZone] = useState("Toàn đơn vị");

  const details = pageDetails[section];
  const metrics = estimateDuration(script);
  const filteredDrafts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");
    if (!query) return drafts;
    return drafts.filter(
      (draft) =>
        draft.title.toLocaleLowerCase("vi").includes(query) ||
        draft.text.toLocaleLowerCase("vi").includes(query),
    );
  }, [drafts, search]);

  useEffect(() => {
    setWebGpuAvailable(typeof navigator !== "undefined" && "gpu" in navigator);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const updateVoices = () => {
      const available = window.speechSynthesis.getVoices().filter((voice) => voice.localService);
      setLocalVoices(available);
      setSelectedVoice((current) => {
        if (available.some((voice) => voice.name === current)) return current;
        const vietnameseVoice = available.find((voice) => voice.lang.toLowerCase().startsWith("vi"));
        return vietnameseVoice?.name ?? available[0]?.name ?? "";
      });
    };

    updateVoices();
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
  }, []);

  useEffect(
    () => () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    },
    [],
  );

  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  };

  async function handleLoadModel() {
    if (!webGpuAvailable) {
      setModelState("error");
      setModelNote("Thiết bị hoặc trình duyệt này chưa hỗ trợ WebGPU.");
      return;
    }
    setModelState("loading");
    setModelProgress(0);
    setModelNote("Đang chuẩn bị mô hình trên thiết bị…");
    setAiError("");
    try {
      await prepareOfflineEngine(({ progress, text }) => {
        setModelProgress(Math.round(progress * 100));
        setModelNote(text || "Đang tải mô hình vào bộ nhớ trình duyệt…");
      });
      setModelState("ready");
      setModelProgress(100);
      setModelNote("Mô hình đã sẵn sàng trên thiết bị này.");
    } catch {
      setModelState("error");
      setModelNote("Không thể nạp mô hình. Hãy kiểm tra WebGPU và thử lại.");
    }
  }

  async function handleAiEdit() {
    if (!script.trim() || modelState !== "ready") return;
    setAiBusy(true);
    setAiError("");
    setAiResult("");
    try {
      await editBroadcastText(script, editorialMode, setAiResult);
    } catch {
      setAiError("Chưa xử lý được bản tin. Nội dung gốc vẫn được giữ nguyên.");
    } finally {
      setAiBusy(false);
    }
  }

  function handleSaveDraft() {
    const savedTitle = title.trim() || "Bản tin chưa đặt tên";
    const now = new Date();
    const timeLabel = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(now);
    const newDraft: Draft = {
      id: `draft-${now.getTime()}`,
      title: savedTitle,
      text: script,
      status: "Bản nháp",
      updatedAt: timeLabel,
    };
    setDrafts((current) => [newDraft, ...current]);
    notify("Đã giữ bản nháp trong phiên làm việc này.");
  }

  function handleDownloadText() {
    const file = new Blob([`${title.trim() || "Bản tin"}\n\n${script}`], {
      type: "text/plain;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = `${(title.trim() || "ban-tin").replace(/[^\p{L}\p{N}-]+/gu, "-")}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
    notify("Đã xuất nội dung thành tệp văn bản trên thiết bị.");
  }

  function handleSpeak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      notify("Thiết bị chưa có chức năng đọc văn bản ngoại tuyến.");
      return;
    }
    const voice = localVoices.find((item) => item.name === selectedVoice);
    if (!voice) {
      notify("Chưa tìm thấy giọng đọc ngoại tuyến trên thiết bị.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.voice = voice;
    utterance.lang = voice.lang || "vi-VN";
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  function openDraft(draft: Draft) {
    setTitle(draft.title);
    setScript(draft.text);
    setAiResult("");
    setSection("editor");
  }

  function handleScheduleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!scheduleAt) return;
    const scheduleDate = new Date(scheduleAt);
    const formattedTime = new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(scheduleDate);
    const entry: ScheduleEntry = {
      id: `schedule-${scheduleDate.getTime()}`,
      title: scheduleTitle.trim() || title.trim() || "Bản tin mới",
      time: `${formattedTime} · Bản xem trước`,
      zone: scheduleZone,
      status: "Chưa kết nối thiết bị",
    };
    setSchedules((current) => [entry, ...current]);
    setScheduleTitle("");
    setScheduleAt("");
    setScheduleFormOpen(false);
    notify("Đã thêm lịch phát vào phiên xem trước.");
  }

  const openScheduleForm = () => {
    setSection("management");
    setScheduleFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
              <RadioTower size={21} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold leading-tight">OMIR-AI</p>
              <p className="truncate text-xs text-muted-foreground">Hệ thống truyền thanh nội bộ</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 border-l border-border pl-4 sm:flex">
              <LockKeyhole size={15} className="text-positive" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-foreground">Ngoại tuyến</p>
                <p className="text-[11px] text-muted-foreground">Nội dung ở trên thiết bị</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Trợ giúp"
              title="Trợ giúp"
              onClick={() => setSection("help")}
            >
              <CircleHelp />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Thông báo"
              title="Thông báo"
              onClick={() => notify("Không có thông báo mới trong phiên này.")}
            >
              <Bell />
            </Button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-[1680px] gap-1 overflow-x-auto px-3 sm:px-6" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={active ? "secondary" : "ghost"}
                aria-current={active ? "page" : undefined}
                onClick={() => setSection(item.id)}
                className={`h-10 shrink-0 rounded-none border-b-2 px-3 ${active ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
              >
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:py-8">
        {section === "editor" ? (
          <EditorView
            details={details}
            title={title}
            setTitle={setTitle}
            script={script}
            setScript={setScript}
            metrics={metrics}
            modelState={modelState}
            modelProgress={modelProgress}
            modelNote={modelNote}
            webGpuAvailable={webGpuAvailable}
            editorialMode={editorialMode}
            setEditorialMode={setEditorialMode}
            aiBusy={aiBusy}
            aiResult={aiResult}
            aiError={aiError}
            isSpeaking={isSpeaking}
            localVoices={localVoices}
            selectedVoice={selectedVoice}
            setSelectedVoice={setSelectedVoice}
            onLoadModel={handleLoadModel}
            onAiEdit={handleAiEdit}
            onApplyAi={() => {
              if (!aiResult) return;
              setScript(aiResult);
              setAiResult("");
              notify("Đã thay nội dung bằng bản biên tập ngoại tuyến.");
            }}
            onNormalize={() => {
              setScript(normalizeText(script));
              notify("Đã chuẩn hóa khoảng trắng và dấu câu trên thiết bị.");
            }}
            onSave={handleSaveDraft}
            onDownload={handleDownloadText}
            onSchedule={openScheduleForm}
            onSpeak={handleSpeak}
            onStopSpeak={stopSpeaking}
          />
        ) : null}

        {section === "studio" ? (
          <StudioView
            details={details}
            script={script}
            setScript={setScript}
            localVoices={localVoices}
            selectedVoice={selectedVoice}
            setSelectedVoice={setSelectedVoice}
            isSpeaking={isSpeaking}
            onSpeak={handleSpeak}
            onStopSpeak={stopSpeaking}
            onBack={() => setSection("editor")}
          />
        ) : null}

        {section === "home" ? (
          <DashboardView
            details={details}
            drafts={drafts}
            schedules={schedules}
            onOpenDraft={openDraft}
            onOpenEditor={() => setSection("editor")}
            onOpenSchedule={openScheduleForm}
          />
        ) : null}

        {section === "library" ? (
          <LibraryView
            details={details}
            drafts={filteredDrafts}
            search={search}
            setSearch={setSearch}
            onOpenDraft={openDraft}
          />
        ) : null}

        {section === "management" ? (
          <ManagementView
            details={details}
            schedules={schedules}
            formOpen={scheduleFormOpen}
            setFormOpen={setScheduleFormOpen}
            scheduleTitle={scheduleTitle}
            setScheduleTitle={setScheduleTitle}
            scheduleAt={scheduleAt}
            setScheduleAt={setScheduleAt}
            scheduleZone={scheduleZone}
            setScheduleZone={setScheduleZone}
            onSubmit={handleScheduleSubmit}
          />
        ) : null}

        {section === "radio" ? (
          <RadioView details={details} onOpenStudio={() => setSection("studio")} />
        ) : null}

        {section === "settings" ? (
          <SettingsView
            details={details}
            modelState={modelState}
            modelNote={modelNote}
            localVoiceCount={localVoices.length}
            webGpuAvailable={webGpuAvailable}
            onLoadModel={handleLoadModel}
          />
        ) : null}

        {section === "help" ? <HelpView details={details} /> : null}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-sm border border-border bg-surface-raised text-positive">
              <Radio size={16} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-xs font-semibold">PHÁT THANH</span>
                <StatusMark label="Chưa kết nối thiết bị" tone="muted" />
              </div>
              <p className="truncate text-[11px] text-muted-foreground">Phiên xem trước · nội dung chưa được phát ra loa</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">{modelState === "ready" ? "AI tại chỗ sẵn sàng" : "AI tại chỗ chưa nạp"}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={isSpeaking ? stopSpeaking : handleSpeak}
              disabled={!localVoices.length}
              aria-label={isSpeaking ? "Dừng đọc thử" : "Đọc thử nội dung"}
            >
              {isSpeaking ? <Pause /> : <Headphones />}
              <span className="hidden sm:inline">{isSpeaking ? "Dừng đọc" : "Nghe thử"}</span>
            </Button>
          </div>
        </div>
      </div>

      {notice ? (
        <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 border border-border bg-popover px-4 py-3 text-sm text-foreground shadow-lg">
          {notice}
        </div>
      ) : null}
    </div>
  );
}

function EditorView({
  details,
  title,
  setTitle,
  script,
  setScript,
  metrics,
  modelState,
  modelProgress,
  modelNote,
  webGpuAvailable,
  editorialMode,
  setEditorialMode,
  aiBusy,
  aiResult,
  aiError,
  isSpeaking,
  localVoices,
  selectedVoice,
  setSelectedVoice,
  onLoadModel,
  onAiEdit,
  onApplyAi,
  onNormalize,
  onSave,
  onDownload,
  onSchedule,
  onSpeak,
  onStopSpeak,
}: {
  details: { title: string; eyebrow: string; description: string };
  title: string;
  setTitle: (value: string) => void;
  script: string;
  setScript: (value: string) => void;
  metrics: { wordCount: number; minutes: number };
  modelState: "idle" | "loading" | "ready" | "error";
  modelProgress: number;
  modelNote: string;
  webGpuAvailable: boolean;
  editorialMode: EditorialMode;
  setEditorialMode: (value: EditorialMode) => void;
  aiBusy: boolean;
  aiResult: string;
  aiError: string;
  isSpeaking: boolean;
  localVoices: SpeechSynthesisVoice[];
  selectedVoice: string;
  setSelectedVoice: (value: string) => void;
  onLoadModel: () => void;
  onAiEdit: () => void;
  onApplyAi: () => void;
  onNormalize: () => void;
  onSave: () => void;
  onDownload: () => void;
  onSchedule: () => void;
  onSpeak: () => void;
  onStopSpeak: () => void;
}) {
  return (
    <>
      <PageHeading
        {...details}
        action={
          <>
            <Button type="button" variant="outline" onClick={onSchedule}>
              <CalendarPlus /> Lập lịch phát
            </Button>
            <Button type="button" onClick={onSave}>
              <Save /> Lưu bản nháp
            </Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.78fr)]">
        <section className="min-w-0 border border-border bg-card/70">
          <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-sm bg-accent text-accent-foreground">
                <FileText size={17} aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold">Nội dung phát thanh</p>
                <p className="text-xs text-muted-foreground">Bản nháp đang làm việc</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="outline" onClick={onNormalize}>
                <Check /> Chuẩn hóa
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setScript("")}>
                <X /> Xóa nội dung
              </Button>
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            <label className="block space-y-2">
              <span className="text-xs font-medium text-muted-foreground">Tên bản tin</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="h-10 w-full rounded-sm border border-input bg-surface-sunken px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Tên bản tin"
                maxLength={120}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
                <span>Nội dung gốc</span>
                <span>{script.length.toLocaleString("vi-VN")} ký tự</span>
              </span>
              <textarea
                value={script}
                onChange={(event) => setScript(event.target.value)}
                className="min-h-64 w-full resize-y rounded-sm border border-input bg-surface-sunken p-4 text-sm leading-7 text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Nội dung gốc"
                placeholder="Nhập nội dung bản tin…"
                maxLength={20000}
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <span>{metrics.wordCount.toLocaleString("vi-VN")} từ</span>
                <span>Thời lượng đọc ước tính: ~{metrics.minutes} phút</span>
              </div>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="ghost" onClick={onDownload}>
                  <FileAudio /> Tải văn bản
                </Button>
              </div>
            </div>

            <OfflineAssistant
              modelState={modelState}
              modelProgress={modelProgress}
              modelNote={modelNote}
              webGpuAvailable={webGpuAvailable}
              editorialMode={editorialMode}
              setEditorialMode={setEditorialMode}
              busy={aiBusy}
              result={aiResult}
              error={aiError}
              source={script}
              onLoadModel={onLoadModel}
              onEdit={onAiEdit}
              onApply={onApplyAi}
            />
          </div>
        </section>

        <VoicePanel
          script={script}
          localVoices={localVoices}
          selectedVoice={selectedVoice}
          setSelectedVoice={setSelectedVoice}
          isSpeaking={isSpeaking}
          onSpeak={onSpeak}
          onStopSpeak={onStopSpeak}
        />
      </div>
    </>
  );
}

function OfflineAssistant({
  modelState,
  modelProgress,
  modelNote,
  webGpuAvailable,
  editorialMode,
  setEditorialMode,
  busy,
  result,
  error,
  source,
  onLoadModel,
  onEdit,
  onApply,
}: {
  modelState: "idle" | "loading" | "ready" | "error";
  modelProgress: number;
  modelNote: string;
  webGpuAvailable: boolean;
  editorialMode: EditorialMode;
  setEditorialMode: (value: EditorialMode) => void;
  busy: boolean;
  result: string;
  error: string;
  source: string;
  onLoadModel: () => void;
  onEdit: () => void;
  onApply: () => void;
}) {
  return (
    <section className="border border-border bg-surface/70" aria-labelledby="offline-ai-heading">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-sm bg-primary text-primary-foreground">
            <Sparkles size={17} aria-hidden="true" />
          </div>
          <div>
            <h2 id="offline-ai-heading" className="text-sm font-semibold">Trợ lý biên tập tại chỗ</h2>
            <p className="text-xs text-muted-foreground">Không gửi bản tin ra dịch vụ AI</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start rounded-sm border border-border px-2 py-1 text-[11px] text-positive">
          <LockKeyhole size={12} aria-hidden="true" /> NGOẠI TUYẾN
        </span>
      </div>

      <div className="space-y-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Tác vụ biên tập</span>
            <select
              value={editorialMode}
              onChange={(event) => setEditorialMode(event.target.value as EditorialMode)}
              aria-label="Tác vụ biên tập"
              className="h-10 w-full rounded-sm border border-input bg-surface-sunken px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="polish">Biên tập trang trọng</option>
              <option value="shorten">Rút gọn để phát thanh</option>
              <option value="proofread">Sửa chính tả và dấu câu</option>
            </select>
          </label>
          <Button type="button" onClick={onEdit} disabled={modelState !== "ready" || busy || !source.trim()}>
            <Sparkles /> {busy ? "Đang biên tập…" : "Biên tập ngoại tuyến"}
          </Button>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground">
              {modelState === "ready" ? "Mô hình đã nạp" : "Mô hình chưa nạp"}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {modelNote || "Tải mô hình một lần qua mạng; bản tin vẫn được xử lý ngay trên thiết bị."}
            </p>
          </div>
          <Button
            type="button"
            variant={modelState === "ready" ? "outline" : "secondary"}
            onClick={onLoadModel}
            disabled={modelState === "loading" || modelState === "ready" || !webGpuAvailable}
          >
            <DownloadIcon /> {modelState === "loading" ? `Đang nạp ${modelProgress}%` : modelState === "ready" ? "Đã sẵn sàng" : "Tải mô hình về thiết bị"}
          </Button>
        </div>

        {!webGpuAvailable ? (
          <p role="status" className="flex items-start gap-2 border-l-2 border-amber bg-surface-raised px-3 py-2 text-xs leading-5 text-muted-foreground">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
            Mô hình ngoại tuyến cần trình duyệt có WebGPU. Nội dung gốc vẫn có thể soạn và tải xuống.
          </p>
        ) : null}

        {modelState === "loading" ? (
          <div className="space-y-2" role="status" aria-live="polite">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full animate-pulse bg-primary" />
            </div>
            <p className="text-xs text-muted-foreground">Tải và khởi tạo mô hình: {modelProgress}%</p>
          </div>
        ) : null}

        {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}

        {result ? (
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground">Bản biên tập ngoại tuyến</p>
              <span className="text-[11px] text-amber">Kiểm tra nội dung trước khi phát</span>
            </div>
            <div className="max-h-64 overflow-auto border border-border bg-surface-sunken p-3 text-sm leading-6 text-foreground">
              {result}
            </div>
            <Button type="button" size="sm" onClick={onApply}>
              <Check /> Dùng bản này
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function DownloadIcon() {
  return <BookOpenText aria-hidden="true" />;
}

function VoicePanel({
  script,
  localVoices,
  selectedVoice,
  setSelectedVoice,
  isSpeaking,
  onSpeak,
  onStopSpeak,
}: {
  script: string;
  localVoices: SpeechSynthesisVoice[];
  selectedVoice: string;
  setSelectedVoice: (value: string) => void;
  isSpeaking: boolean;
  onSpeak: () => void;
  onStopSpeak: () => void;
}) {
  return (
    <section className="min-w-0 border border-border bg-card/70">
      <div className="border-b border-border px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-sm bg-accent text-accent-foreground">
              <Mic2 size={17} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber">GIỌNG ĐỌC</p>
              <h2 className="mt-1 text-base font-semibold">Nghe thử trên thiết bị</h2>
            </div>
          </div>
          <StatusMark label="Chỉ giọng tại chỗ" tone="positive" />
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <label className="block space-y-2">
          <span className="text-xs font-medium text-muted-foreground">Giọng đọc ngoại tuyến</span>
          <select
            value={selectedVoice}
            onChange={(event) => setSelectedVoice(event.target.value)}
            disabled={!localVoices.length}
            aria-label="Chọn giọng đọc ngoại tuyến"
            className="h-10 w-full rounded-sm border border-input bg-surface-sunken px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!localVoices.length ? <option value="">Không có giọng cài sẵn</option> : null}
            {localVoices.map((voice) => (
              <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                {voice.name} · {voice.lang}
              </option>
            ))}
          </select>
        </label>

        <div className="border-y border-border py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Bản đọc hiện tại</p>
              <p className="mt-1 text-xs text-muted-foreground">{script.trim() ? `${script.trim().split(/\s+/).length} từ` : "Chưa có nội dung"}</p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-raised text-positive">
              <Volume2 size={17} aria-hidden="true" />
            </div>
          </div>
          <p className="line-clamp-4 min-h-20 text-sm leading-6 text-muted-foreground">
            {script.trim() || "Nội dung văn bản sẽ xuất hiện tại đây."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={isSpeaking ? onStopSpeak : onSpeak} disabled={!localVoices.length || !script.trim()}>
            {isSpeaking ? <Pause /> : <Play />}
            {isSpeaking ? "Dừng nghe thử" : "Nghe thử giọng đọc"}
          </Button>
          {!localVoices.length ? (
            <span className="self-center text-xs text-muted-foreground">Cần có giọng đọc được cài trên thiết bị.</span>
          ) : null}
        </div>

        <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-positive" aria-hidden="true" />
          Chỉ sử dụng giọng được đánh dấu ngoại tuyến; không tải bản tin lên dịch vụ giọng đọc.
        </p>
      </div>
    </section>
  );
}

function DashboardView({
  details,
  drafts,
  schedules,
  onOpenDraft,
  onOpenEditor,
  onOpenSchedule,
}: {
  details: { title: string; eyebrow: string; description: string };
  drafts: Draft[];
  schedules: ScheduleEntry[];
  onOpenDraft: (draft: Draft) => void;
  onOpenEditor: () => void;
  onOpenSchedule: () => void;
}) {
  return (
    <>
      <PageHeading
        {...details}
        action={
          <Button type="button" onClick={onOpenEditor}>
            <Plus /> Soạn bản tin
          </Button>
        }
      />

      <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
        <Metric icon={FileText} label="Bản tin trong phiên" value={`${drafts.length}`} note="Bản nháp và tư liệu mẫu" />
        <Metric icon={CalendarClock} label="Mục trong lịch" value={`${schedules.length}`} note="Chưa gửi ra thiết bị phát" />
        <Metric icon={RadioTower} label="Thiết bị phát" value="Ngoại tuyến" note="Chưa kết nối loa phát" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <section className="border border-border bg-card/70">
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <div>
              <p className="text-sm font-semibold">Bản tin gần đây</p>
              <p className="mt-1 text-xs text-muted-foreground">Các mục chỉ tồn tại trong phiên xem trước</p>
            </div>
            <Button type="button" size="sm" variant="ghost" onClick={onOpenEditor}>Mở trình soạn</Button>
          </div>
          <div className="divide-y divide-border">
            {drafts.slice(0, 3).map((draft) => (
              <button
                type="button"
                key={draft.id}
                onClick={() => onOpenDraft(draft)}
                className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-accent/60"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <FileText size={17} className="mt-0.5 shrink-0 text-positive" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{draft.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{draft.text}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{draft.updatedAt}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="border border-border bg-card/70">
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <div>
              <p className="text-sm font-semibold">Lịch phát sắp tới</p>
              <p className="mt-1 text-xs text-muted-foreground">Lịch bản xem trước tại chỗ</p>
            </div>
            <Button type="button" size="icon" variant="ghost" aria-label="Thêm lịch phát" onClick={onOpenSchedule}>
              <CalendarPlus />
            </Button>
          </div>
          <div className="divide-y divide-border">
            {schedules.slice(0, 3).map((item) => (
              <div key={item.id} className="flex gap-3 px-4 py-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-raised text-amber">
                  <CalendarClock size={16} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.time} · {item.zone}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="bg-card px-4 py-4 sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{note}</p>
        </div>
        <Icon size={18} className="text-positive" aria-hidden="true" />
      </div>
    </div>
  );
}

function StudioView({
  details,
  script,
  setScript,
  localVoices,
  selectedVoice,
  setSelectedVoice,
  isSpeaking,
  onSpeak,
  onStopSpeak,
  onBack,
}: {
  details: { title: string; eyebrow: string; description: string };
  script: string;
  setScript: (value: string) => void;
  localVoices: SpeechSynthesisVoice[];
  selectedVoice: string;
  setSelectedVoice: (value: string) => void;
  isSpeaking: boolean;
  onSpeak: () => void;
  onStopSpeak: () => void;
  onBack: () => void;
}) {
  return (
    <>
      <PageHeading {...details} action={<Button type="button" variant="outline" onClick={onBack}>Quay lại soạn thảo</Button>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <section className="border border-border bg-card/70 p-4 sm:p-5">
          <label className="block space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Văn bản đọc thử</span>
            <textarea
              value={script}
              onChange={(event) => setScript(event.target.value)}
              aria-label="Văn bản đọc thử"
              className="min-h-80 w-full resize-y rounded-sm border border-input bg-surface-sunken p-4 text-sm leading-7 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <p className="mt-3 text-xs text-muted-foreground">Chỉnh sửa ở đây sẽ cập nhật nội dung đang soạn.</p>
        </section>
        <VoicePanel
          script={script}
          localVoices={localVoices}
          selectedVoice={selectedVoice}
          setSelectedVoice={setSelectedVoice}
          isSpeaking={isSpeaking}
          onSpeak={onSpeak}
          onStopSpeak={onStopSpeak}
        />
      </div>
    </>
  );
}

function LibraryView({
  details,
  drafts,
  search,
  setSearch,
  onOpenDraft,
}: {
  details: { title: string; eyebrow: string; description: string };
  drafts: Draft[];
  search: string;
  setSearch: (value: string) => void;
  onOpenDraft: (draft: Draft) => void;
}) {
  return (
    <>
      <PageHeading {...details} />
      <section className="border border-border bg-card/70">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm font-semibold">Bản tin và tư liệu mẫu</p>
          <label className="relative w-full sm:max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Tìm trong kho tư liệu"
              placeholder="Tìm tên hoặc nội dung…"
              className="h-10 w-full rounded-sm border border-input bg-surface-sunken pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        </div>
        <div className="divide-y divide-border">
          {drafts.length ? (
            drafts.map((draft) => (
              <div key={draft.id} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-sm border border-border bg-surface-raised text-positive">
                    <FileText size={16} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{draft.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{draft.text}</p>
                    <p className="mt-2 text-[11px] text-amber">{draft.status} · {draft.updatedAt}</p>
                  </div>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => onOpenDraft(draft)}>
                  Mở bản tin
                </Button>
              </div>
            ))
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">Không tìm thấy mục phù hợp.</p>
          )}
        </div>
      </section>
    </>
  );
}

function ManagementView({
  details,
  schedules,
  formOpen,
  setFormOpen,
  scheduleTitle,
  setScheduleTitle,
  scheduleAt,
  setScheduleAt,
  scheduleZone,
  setScheduleZone,
  onSubmit,
}: {
  details: { title: string; eyebrow: string; description: string };
  schedules: ScheduleEntry[];
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
  scheduleTitle: string;
  setScheduleTitle: (value: string) => void;
  scheduleAt: string;
  setScheduleAt: (value: string) => void;
  scheduleZone: string;
  setScheduleZone: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <>
      <PageHeading
        {...details}
        action={
          <Button type="button" onClick={() => setFormOpen(!formOpen)}>
            {formOpen ? <X /> : <Plus />}{formOpen ? "Đóng biểu mẫu" : "Tạo lịch phát"}
          </Button>
        }
      />

      {formOpen ? (
        <form onSubmit={onSubmit} className="mb-5 grid gap-4 border border-border bg-card/70 p-4 sm:grid-cols-2 sm:p-5">
          <label className="space-y-2 sm:col-span-2">
            <span className="text-xs font-medium text-muted-foreground">Tên mục phát</span>
            <input
              value={scheduleTitle}
              onChange={(event) => setScheduleTitle(event.target.value)}
              className="h-10 w-full rounded-sm border border-input bg-surface-sunken px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Tên bản tin"
              maxLength={120}
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Thời điểm</span>
            <input
              type="datetime-local"
              value={scheduleAt}
              onChange={(event) => setScheduleAt(event.target.value)}
              required
              aria-label="Thời điểm phát"
              className="h-10 w-full rounded-sm border border-input bg-surface-sunken px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Khu vực</span>
            <select
              value={scheduleZone}
              onChange={(event) => setScheduleZone(event.target.value)}
              className="h-10 w-full rounded-sm border border-input bg-surface-sunken px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option>Toàn đơn vị</option>
              <option>Khu làm việc</option>
              <option>Khu sinh hoạt</option>
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" disabled={!scheduleAt}><CalendarPlus /> Thêm vào lịch</Button>
            <p className="text-xs text-muted-foreground">Chỉ tạo mục trong phiên xem trước; chưa gửi tới thiết bị phát.</p>
          </div>
        </form>
      ) : null}

      <section className="border border-border bg-card/70">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(130px,0.42fr)_minmax(110px,0.35fr)] gap-3 border-b border-border bg-surface px-4 py-3 text-[11px] font-semibold text-muted-foreground sm:px-5">
          <span>BẢN TIN</span><span>THỜI ĐIỂM · KHU VỰC</span><span>TRẠNG THÁI</span>
        </div>
        <div className="divide-y divide-border">
          {schedules.map((item) => (
            <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_minmax(130px,0.42fr)_minmax(110px,0.35fr)] gap-3 px-4 py-4 sm:px-5">
              <div className="flex min-w-0 items-start gap-3">
                <CalendarClock size={16} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
                <p className="truncate text-sm font-medium">{item.title}</p>
              </div>
              <div className="min-w-0 text-xs leading-5 text-muted-foreground">{item.time}<br className="hidden sm:block" />{item.zone}</div>
              <span className="text-xs text-muted-foreground">{item.status}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function RadioView({
  details,
  onOpenStudio,
}: {
  details: { title: string; eyebrow: string; description: string };
  onOpenStudio: () => void;
}) {
  return (
    <>
      <PageHeading {...details} />
      <section className="border border-border bg-card/70">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.55fr)]">
          <div className="border-b border-border p-5 lg:border-b-0 lg:border-r sm:p-7">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-sm border border-border bg-surface-raised text-amber">
                <WifiOff size={20} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber">TRẠNG THÁI KẾT NỐI</p>
                <h2 className="mt-1 text-xl font-semibold">Chưa kết nối thiết bị phát</h2>
              </div>
            </div>
            <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground">
              Bảng này đang ở chế độ xem trước. Nội dung chưa được phát ra hệ thống loa.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={onOpenStudio}>
                <Headphones /> Kiểm tra giọng đọc tại chỗ
              </Button>
            </div>
          </div>
          <div className="grid content-center gap-4 p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <Activity size={17} className="mt-0.5 text-positive" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">AI ngoại tuyến</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Mô hình xử lý bản tin trực tiếp trên thiết bị.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck size={17} className="mt-0.5 text-positive" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Nội dung được giữ tại chỗ</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Chỉ các tệp mô hình được tải khi người dùng yêu cầu.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function SettingsView({
  details,
  modelState,
  modelNote,
  localVoiceCount,
  webGpuAvailable,
  onLoadModel,
}: {
  details: { title: string; eyebrow: string; description: string };
  modelState: "idle" | "loading" | "ready" | "error";
  modelNote: string;
  localVoiceCount: number;
  webGpuAvailable: boolean;
  onLoadModel: () => void;
}) {
  return (
    <>
      <PageHeading {...details} />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="border border-border bg-card/70">
          <div className="flex items-center gap-3 border-b border-border p-4 sm:p-5">
            <LockKeyhole size={18} className="text-positive" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold">Mô hình biên tập ngoại tuyến</h2>
              <p className="mt-1 text-xs text-muted-foreground">{modelNote || "Chưa nạp trong phiên làm việc này."}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <StatusMark label={modelState === "ready" ? "Sẵn sàng" : webGpuAvailable ? "Chưa nạp" : "Thiếu WebGPU"} tone={modelState === "ready" ? "positive" : "amber"} />
            <Button type="button" variant="outline" onClick={onLoadModel} disabled={!webGpuAvailable || modelState === "loading" || modelState === "ready"}>
              <DownloadIcon /> Tải mô hình về thiết bị
            </Button>
          </div>
        </section>
        <section className="border border-border bg-card/70">
          <div className="flex items-center gap-3 border-b border-border p-4 sm:p-5">
            <Volume2 size={18} className="text-amber" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold">Giọng đọc ngoại tuyến</h2>
              <p className="mt-1 text-xs text-muted-foreground">{localVoiceCount ? `${localVoiceCount} giọng tại chỗ khả dụng` : "Chưa có giọng cài sẵn trên thiết bị"}</p>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <StatusMark label="Không dùng dịch vụ giọng đọc trực tuyến" tone="positive" />
          </div>
        </section>
      </div>
    </>
  );
}

function HelpView({ details }: { details: { title: string; eyebrow: string; description: string } }) {
  return (
    <>
      <PageHeading {...details} />
      <section className="border border-border bg-card/70">
        <div className="flex items-start gap-4 p-5 sm:p-7">
          <div className="grid size-10 shrink-0 place-items-center rounded-sm bg-accent text-accent-foreground">
            <CircleHelp size={18} aria-hidden="true" />
          </div>
          <div className="space-y-3">
            <h2 className="text-base font-semibold">OMIR-AI · Phiên xem trước</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Mô hình biên tập chạy tại chỗ cần WebGPU và tải tệp mô hình trước lần sử dụng đầu tiên. Chức năng phát thanh thực cần thiết bị được kết nối và cấu hình riêng.
            </p>
            <StatusMark label="Bản tin không được gửi đến dịch vụ AI" tone="positive" />
          </div>
        </div>
      </section>
    </>
  );
}

export { Workbench };