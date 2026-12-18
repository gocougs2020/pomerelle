import { Text } from "react-email";
import { EmailLayout, brand, headingStyle, textStyle } from "./layout";

export default function SignInCodeEmail({ code = "123456", minutes = 15 }: { code: string; minutes: number }) {
  return (
    <EmailLayout preview={`Your Pomerelle sign-in code is ${code}`}>
      <Text style={headingStyle}>Your sign-in code</Text>
      <Text style={textStyle}>Enter this code on the Pomerelle admin sign-in page:</Text>
      <Text
        style={{
          fontSize: 36,
          letterSpacing: "8px",
          fontWeight: 800,
          fontFamily: "Menlo, Consolas, monospace",
          backgroundColor: brand.snow,
          borderRadius: 8,
          padding: "12px 16px",
          textAlign: "center",
          margin: "0 0 16px",
        }}
      >
        {code}
      </Text>
      <Text style={textStyle}>It works for {minutes} minutes. If you didn&apos;t ask to sign in, ignore this email; nothing happens without the code.</Text>
    </EmailLayout>
  );
}
