export type ItemType = "inbox" | "project" | "area" | "resource" | "archive";
export type ProjectStatus = "active" | "paused" | "completed";

export interface Item {
  id: string;
  user_id: string;
  type: ItemType;
  title: string;
  content: string;
  status: ProjectStatus | null;
  next_action: string | null;
  external_url: string | null;
  is_kept: boolean;
  previous_type: ItemType | null;
  created_at: string;
  updated_at: string;
  last_opened_at: string | null;
}

export const TYPE_LABELS: Record<ItemType, string> = {
  inbox: "Inbox",
  project: "Project",
  area: "Area",
  resource: "Resource",
  archive: "Arsip"
};

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Aktif",
  paused: "Pause",
  completed: "Selesai"
};
