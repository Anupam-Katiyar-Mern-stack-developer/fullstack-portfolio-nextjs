import AdminSidebar from "@/components/admin/AdminSidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Admin CMS",
    robots: { index: false, follow: false },
};
export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminSidebar>{children}</AdminSidebar>;
}