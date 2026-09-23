import FeedHeader from "@/components/home/FeedHeader";
import FeedList from "@/components/home/FeedList";
import CreatePost from "@/components/home/CreatePost";
import BottomNavigation from "@/components/home/BottomNavigation";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <FeedHeader />

      <main className="mx-auto max-w-[600px] pb-[90px]">
        <CreatePost />
        <FeedList />
      </main>

      <BottomNavigation />
    </div>
  );
}