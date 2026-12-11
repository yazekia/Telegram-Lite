import { useChatStore } from "./store/useChatStore";
import { AuthScreen } from "./components/auth/AuthScreen";
import { ChatLayout } from "./components/chat/ChatLayout";

/**
 * Корневой компонент приложения.
 * Маршрутизация на уровне состояния:
 * - Если пользователь авторизован (authStep === "authenticated") → ChatLayout
 * - В противном случае → AuthScreen
 *
 * Благодаря persist middleware Zustand, после перезагрузки страницы
 * состояние авторизации восстанавливается из localStorage, и пользователь
 * может сразу попасть в чат-интерфейс, минуя экран авторизации.
 */
function App() {
  // Получаем текущий шаг авторизации из стора
  const authStep = useChatStore((s) => s.authStep);

  // Проверяем, авторизован ли пользователь
  const isAuthenticated = authStep === "authenticated";

  return isAuthenticated ? <ChatLayout /> : <AuthScreen />;
}

export default App;
