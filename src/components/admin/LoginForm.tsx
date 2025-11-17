"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogIn } from "lucide-react";
import { useAuth } from "@/firebase";
import { signInWithEmailAndPassword, getIdToken } from "firebase/auth";
import { useStoreSettings } from "@/hooks/use-store-settings";

const loginSchema = z.object({
  email: z.string().email("Endereço de email inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { settings } = useStoreSettings();
  const buttonColor = settings.buttonColor || '#22c55e';

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      // Try to set an ID token cookie so middleware can detect an authenticated session.
      try {
        const idToken = await getIdToken(credential.user);
        const maxAge = 60 * 60 * 24; // 1 day
        const secure = process.env.NODE_ENV === "production" ? "; Secure; SameSite=Strict" : "";
        document.cookie = `token=${idToken}; Max-Age=${maxAge}; path=/` + secure;
      } catch (cookieErr) {
        console.warn("Failed to set session cookie:", cookieErr);
      }

      toast({ title: "Login realizado", description: "Bem-vindo de volta!" });
      router.push("/admin");
    } catch (err: any) {
      let errorMessage = "Algo deu errado. Por favor, tente novamente.";
      if (err.code) {
        switch (err.code) {
          case "auth/user-not-found":
          case "auth/wrong-password":
            errorMessage = "Email ou senha inválidos.";
            break;
          case "auth/invalid-email":
            errorMessage = "Por favor insira um endereço de email válido.";
            break;
          default:
            errorMessage = "Ocorreu um erro desconhecido.";
        }
      }
      toast({
        variant: "destructive",
        title: "Falha no login",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="admin@exemplo.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
          <Button 
            type="submit" 
            className="w-full text-white" 
            disabled={isLoading}
            style={{
              backgroundColor: buttonColor,
              borderColor: buttonColor,
            }}
          >
            {isLoading ? 'Entrando...' : <><LogIn className="mr-2 h-4 w-4" /> Entrar</>}
          </Button>
      </form>
    </Form>
  );
}
