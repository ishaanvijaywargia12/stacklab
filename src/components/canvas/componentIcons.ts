import {
  Activity,
  Archive,
  Cloud,
  Cog,
  Cpu,
  Database,
  Globe,
  HardDrive,
  ListOrdered,
  Mail,
  Monitor,
  Route,
  Server,
  Shuffle,
  Zap,
} from "lucide-react";

import type { ComponentKind } from "@/types/content";

export const COMPONENT_ICON: Record<ComponentKind, typeof Monitor> = {
  client: Monitor,
  dns: Globe,
  server: Server,
  controller: Route,
  service: Cpu,
  repository: Archive,
  database: Database,
  cache: Zap,
  loadBalancer: Shuffle,
  queue: ListOrdered,
  worker: Cog,
  objectStorage: HardDrive,
  cdn: Cloud,
  monitoring: Activity,
  externalProvider: Mail,
};
