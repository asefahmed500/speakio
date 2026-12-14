"use client"

import React, { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { AuthShell } from "@/components/auth/auth-shell"
import { loginSchema, type LoginFormData } from "@/lib/validations/auth"
import { apiFetch } from "@/lib/api-client"
import { useAuthUiStore } from "@/stores/use-auth-ui-store"

interface LoginResponse {
  name: string
  email: string
  role: "USER" | "ADMIN"
  targetBand: number | null
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const clearEmailDraft = useAuthUiStore((s) => s.clearEmailDraft)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  React.useEffect(() => {
    let active = true
    // Await rehydration before reading — with skipHydration the store is still
    // at its default value when rehydrate() is merely fired and forgotten.
    void Promise.resolve(useAuthUiStore.persist.rehydrate()).then(() => {
      const draft = useAuthUiStore.getState().emailDraft
      if (active && draft) setValue("email", draft)
    })
    return () => {
      active = false
    }
  }, [setValue])

  const nextPath = searchParams.get("next")
  const dashboardFor = (role: LoginResponse["role"]) =>
    role === "ADMIN" ? "/overview" : "/dashboard"

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null)
    const { data: user, error } = await apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      json: data,
      timeoutMs: 45_000,
    })
    if (error || !user) {
      setServerError(error?.message ?? "Could not sign in.")
      return
    }
    clearEmailDraft()
    const safeNext = nextPath && /^\/[^/\\]/.test(nextPath) ? nextPath : null
    router.push(safeNext ?? dashboardFor(user.role))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-xs text-neutral-500">Welcome back.</p>
      </div>

      {searchParams.get("passwordChanged") === "1" && (
        <p role="status" className="border-l-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          Password updated. Sign in again with your new password.
        </p>
      )}

      {serverError && (
        <p role="alert" className="border-l-2 border-[#111111] bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <div>
          <label htmlFor="login-email" className="text-xs font-medium">Email</label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
            className="mt-1 h-10 border-black/10 bg-white text-sm"
          />
          {errors.email && <p className="mt-1 text-[11px] text-neutral-600">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="login-password" className="text-xs font-medium">Password</label>
          <InputGroup className="mt-1 h-10 border-black/10 bg-white">
            <InputGroupInput
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              {...register("password")}
              className="h-10 text-sm"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.password && <p className="mt-1 text-[11px] text-neutral-600">{errors.password.message}</p>}
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full bg-[#111111] text-xs font-medium text-white hover:bg-black"
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

        <div className="flex items-center justify-between border-t border-black/5 pt-4 text-[11px]">
          <Link href="/register" className="font-medium underline underline-offset-4">
            Create account
          </Link>
          <Link href="/forgot-password" className="text-neutral-500 hover:text-[#111111]">
            Forgot password?
          </Link>
        </div>

        <p className="border-t border-black/5 pt-4 text-center text-[11px] text-neutral-400">
          No sign-in required to <Link href="/verify" className="underline underline-offset-4">verify a certificate</Link>.
        </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-sm text-neutral-400">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
