import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/modules/auth/api/hooks/useAuth.ts";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";

// Zod schema for login form
const loginSchema = z.object({
  username: z.string().min(3, "Логін мінімум три букви"),
  password: z.string().min(3, "Пароль мінімум три букви"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const stripSpaces = (value: string) => value.replace(/\s/g, "");

export const LoginForm = () => {
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = React.useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
    setError,
    setFocus,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { username: "", password: "" },
  });

  React.useEffect(() => {
    setFocus("username");
  }, [setFocus]);

  const usernameField = register("username");
  const passwordField = register("password");

  const stripFieldOnBlur = (name: keyof LoginFormValues) => {
    const stripped = stripSpaces(getValues(name));
    setValue(name, stripped, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = async (data: LoginFormValues) => {
    const username = stripSpaces(data.username);
    const password = stripSpaces(data.password);
    setValue("username", username);
    setValue("password", password);

    try {
      await login(username, password);
      navigate("/", { replace: true });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError("root", { message: err.message });
      } else {
        setError("root", { message: "Сталася невідома помилка" });
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
      noValidate
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Авторизація</h2>
        <p className="text-muted-foreground text-sm">
          Увійдіть до свого облікового запису
        </p>
      </div>
      <Separator />
      <div className="flex flex-col gap-4">
        {errors.root && (
          <Alert variant="destructive">{errors.root.message}</Alert>
        )}
        {error && <Alert variant="destructive">{error}</Alert>}
        <div className="flex flex-col gap-2">
          <Input
            type="text"
            placeholder="Логін"
            autoComplete="username"
            aria-invalid={!!errors.username}
            aria-describedby="username-error"
            {...usernameField}
            onBlur={(event) => {
              usernameField.onBlur(event);
              stripFieldOnBlur("username");
            }}
            disabled={isLoading}
            className="h-11"
          />
          {errors.username && (
            <span
              id="username-error"
              className={cn("block", typography.formError)}
            >
              {errors.username.message}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Пароль"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              aria-describedby="password-error"
              {...passwordField}
              onBlur={(event) => {
                passwordField.onBlur(event);
                stripFieldOnBlur("password");
              }}
              disabled={isLoading}
              className="h-11 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={showPassword ? "Сховати пароль" : "Показати пароль"}
            >
              {showPassword ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <span
              id="password-error"
              className={cn("block", typography.formError)}
            >
              {errors.password.message}
            </span>
          )}
        </div>
        <Button
          type="submit"
          disabled={isLoading}
          className="h-11 w-full"
          size="lg"
        >
          {isLoading ? "Виконую вхід..." : "Вхід"}
        </Button>
      </div>
    </form>
  );
};
