import PasswordCard from "./PasswordCard";
import SessionsCard from "./SessionsCard";
import TwoFactorCard from "./TwoFactorCard";

export default function SecurityTab() {
  return (
    <>
      <PasswordCard />
      <TwoFactorCard />
      <SessionsCard />
    </>
  );
}
