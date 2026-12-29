import type { Metadata } from "next";
import { PageFrame } from "../../components/site-shell";
import { AuthForm } from "../../components/auth-form";
export const metadata: Metadata = { title: "Регистрация — Другим тоном" };
export default function SignupPage() { return <PageFrame><AuthForm mode="signup" /></PageFrame>; }
