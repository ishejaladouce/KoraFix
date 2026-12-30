/*
  Text messages through Africa's Talking (https://africastalking.com).

  Off until these are set on Vercel (and in .env on the laptop):
    AT_USERNAME   your Africa's Talking username ("sandbox" for free testing)
    AT_API_KEY    the API key from their dashboard
    AT_SENDER_ID  optional: the approved sender name, for example KoFi

  While it is off, messages are printed in the terminal and in the Vercel logs instead.
*/
const username = () => process.env.AT_USERNAME?.trim();
const apiKey = () => process.env.AT_API_KEY?.trim();

export const smsOn = () => Boolean(username() && apiKey());

/** Sends one text. Returns false if it could not be sent; never throws. */
export async function sendSms(phone: string, message: string): Promise<boolean> {
  if (!smsOn()) return false;
  const user = username()!;
  const host = user === "sandbox" ? "api.sandbox.africastalking.com" : "api.africastalking.com";
  const body = new URLSearchParams({ username: user, to: phone, message });
  const from = process.env.AT_SENDER_ID?.trim();
  if (from) body.set("from", from);

  try {
    const response = await fetch(`https://${host}/version1/messaging`, {
      method: "POST",
      headers: { apiKey: apiKey()!, Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await response.json().catch(() => null)) as {
      SMSMessageData?: { Recipients?: { status?: string; statusCode?: number }[] };
    } | null;
    const recipient = data?.SMSMessageData?.Recipients?.[0];
    // 100 = processed, 101 = sent, 102 = queued
    const sent = response.ok && recipient !== undefined && [100, 101, 102].includes(recipient.statusCode ?? 0);
    if (!sent) console.error("[KoFi] SMS not sent:", response.status, recipient?.status ?? "no answer");
    return sent;
  } catch (error) {
    console.error("[KoFi] SMS not sent:", error instanceof Error ? error.message : error);
    return false;
  }
}
