export type Primitive = string | number | boolean | null | undefined;

export type Frontmatter = Record<string, Primitive | Primitive[]>;

export type ParseErrorRecord = {
  path: string;
  message: string;
};

export type VaultConfig = {
  displayName: string;
  vaultPath: string | null;
  vaultName: string | null;
  isConfigured: boolean;
  setupMessage: string | null;
};

export type Note = {
  id: string;
  path: string;
  title: string;
  body: string;
  excerpt: string;
  frontmatter: Frontmatter;
  rawFrontmatter: string;
  type: string;
  status: string;
  priority: string;
  deadline: string;
  nextAction: string;
  modifiedAt: string;
  links: string[];
};

export type VaultData = {
  config: VaultConfig;
  notes: Note[];
  parseErrors: ParseErrorRecord[];
  scannedFolders: string[];
  skippedFolders: string[];
  reviewCount: number;
  quarantineCount: number;
};

export type SafeNoteResult =
  | { ok: true; note: Note; obsidianUri: string | null }
  | { ok: false; status: number; message: string };
