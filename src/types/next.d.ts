import "next";

declare module "next" {
  interface PageProps {
    params: Record<string, string | string[]>;
  }
}