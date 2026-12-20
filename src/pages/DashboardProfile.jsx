import ProfileForm from "../components/ProfileForm";
import DashboardHeading from "../layouts/DashboardHeading";

const DashboardProfile = () => (
  <>
    <DashboardHeading title="Profile">Your name, photo and password.</DashboardHeading>
    <ProfileForm />
  </>
);

export default DashboardProfile;
