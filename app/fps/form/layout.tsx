import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Life Insurance Form | Assurifii",
  description: "Life insurance form for using Assurifii's insurance comparison services.",
};

export default function FpsFormLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      {children}
    </div>
  );
}
