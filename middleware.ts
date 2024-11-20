import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Este middleware será executado para todas as rotas que começam com /logged
export function middleware(req: NextRequest) {
  const token =
    req.cookies.get("next-auth.session-token") ||
    req.cookies.get("__Secure-next-auth.session-token")

  // Verifica se o usuário está autenticado
  if (!token && req.nextUrl.pathname.startsWith("/logged")) {
    // Redireciona para a página de login se o usuário não estiver autenticado
    return NextResponse.redirect(new URL("/login", req.url))
  }

  // Permite a continuação da requisição se o usuário estiver autenticado
  return NextResponse.next()
}

// Configura o middleware para ser executado apenas nas rotas que começam com /logged
export const config = {
  matcher: ["/logged/:path*"],
}
