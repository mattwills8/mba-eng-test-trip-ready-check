export type Message = { to: string; subject: string; body: string };

/**
 * Where the real email service connects.
 *
 * Automatic sending is slice 2. Until then the mock prints each message, and a
 * person copies it into an email.
 */
export type Messages = {
  send(message: Message): Promise<void>;
};

export const printedMessages: Messages = {
  async send({ to, subject, body }) {
    console.log(`To: ${to}\nSubject: ${subject}\n\n${body}\n\n${"-".repeat(72)}\n`);
  },
};
