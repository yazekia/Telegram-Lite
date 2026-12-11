import { TelegramClient, Api } from "telegram";
import { StringSession } from "telegram/sessions";

const API_ID = Number(import.meta.env.VITE_TELEGRAM_API_ID);
const API_HASH = import.meta.env.VITE_TELEGRAM_API_HASH as string;

const SESSION_KEY = "telegram_session";

// Загружает сохранённую сессию из localStorage
function loadSession(): StringSession {
  const saved = localStorage.getItem(SESSION_KEY);
  return new StringSession(saved || "");
}

let clientInstance: TelegramClient | null = null;

// Возвращает единственный экземпляр клиента (синглтон)
export function getClient(): TelegramClient {
  if (!clientInstance) {
    clientInstance = new TelegramClient(loadSession(), API_ID, API_HASH, {
      connectionRetries: 5,
    });
  }
  return clientInstance;
}

// Сохраняет текущую сессию в localStorage
export function saveSession(): void {
  const client = getClient();
  const sessionString = client.session.save() as unknown as string;
  localStorage.setItem(SESSION_KEY, sessionString);
}

// Удаляет сессию и сбрасывает клиент
export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  clientInstance = null;
}

// Отправляет код подтверждения на указанный номер
export async function sendCode(phoneNumber: string): Promise<string> {
  const client = getClient();
  await client.connect();
  const result = await client.sendCode(
    { apiId: API_ID, apiHash: API_HASH },
    phoneNumber,
  );
  return result.phoneCodeHash;
}

// Вход по номеру телефона и коду подтверждения
export async function signIn(
  phoneNumber: string,
  phoneCodeHash: string,
  phoneCode: string,
): Promise<void> {
  const client = getClient();
  await client.invoke(
    new Api.auth.SignIn({
      phoneNumber,
      phoneCodeHash,
      phoneCode,
    }),
  );
  saveSession();
}

// Вход с паролем двухфакторной аутентификации (2FA)
export async function signInWithPassword(password: string): Promise<void> {
  const client = getClient();

  const anyClient = client as unknown as {
    computeSRP: (
      passwordInfo: Api.account.Password,
      password: string,
    ) => Promise<Record<string, unknown>>;
  };

  const passwordInfo = await client.invoke(new Api.account.GetPassword());
  const srpCheck = await anyClient.computeSRP(passwordInfo, password);

  await client.invoke(
    new Api.auth.CheckPassword({
      // @ts-expect-error — типы GramJS для CheckPassword неполные
      password: srpCheck,
    }),
  );

  saveSession();
}

// Отправляет текстовое сообщение в чат
export async function sendMessage(peerId: string, text: string): Promise<void> {
  const client = getClient();
  await client.sendMessage(peerId, { message: text });
}
