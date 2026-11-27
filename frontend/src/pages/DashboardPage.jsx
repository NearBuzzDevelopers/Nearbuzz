import ExplorePage from './ExplorePage';

/**
 * DashboardPage — Routes /dashboard directly into the Saved & Following Hub of the Student Portal.
 */
export default function DashboardPage() {
  return <ExplorePage initialTab="saved" />;
}
