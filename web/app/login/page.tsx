import type { Metadata } from "next";
import { PageFrame } from "../../components/site-shell";
import { AuthForm } from "../../components/auth-form";
export const metadata: Metadata = { title: "Войти — Другим тоном" };
export default function LoginPage() { return <PageFrame><AuthForm mode="login" /></PageFrame>; }
