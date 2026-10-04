
import FeedList from "@/components/home/FeedList";
import CreatePost from "@/components/home/CreatePost";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">

      <main className="mx-auto max-w-[600px] pb-[90px]">
        <CreatePost />
        <FeedList />
      
      </main>

    </div>
  );
}