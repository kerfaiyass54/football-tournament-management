export interface ApiConfig {
  readonly baseUrl: string;
  readonly services: Readonly<Record<string, string>>;
}
