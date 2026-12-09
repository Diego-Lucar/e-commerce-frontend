export interface Banner {
  id: number;
  banner: string;
  mobileBanner?: string | null;
  contentType: string;
  active: boolean;
}

