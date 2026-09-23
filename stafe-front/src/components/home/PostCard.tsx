import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
} from "lucide-react";

export interface Post {
  id: string;
  businessName: string;
  businessAvatar: string;
  createdAt: string;
  content: string;
  image: string;
  likes: number;
  comments: number;
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="overflow-hidden bg-white">
      {/* Encabezado */}
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <img
            src={post.businessAvatar}
            alt={post.businessName}
            className="h-11 w-11 rounded-full border border-gray-200 object-cover"
          />

          <div>
            <h2 className="text-[15px] font-semibold text-gray-900">
              {post.businessName}
            </h2>

            <p className="text-[13px] text-gray-500">
              {post.createdAt}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Más opciones"
          className="text-gray-500"
        >
          <MoreHorizontal size={22} />
        </button>
      </div>

      {/* Texto */}
      <div className="px-4 pb-4">
        <p className="text-[16px] leading-7 text-gray-900">
          {post.content}
        </p>
      </div>

      {/* Imagen */}
      <div className="w-full bg-gray-100">
        <img
          src={post.image}
          alt={`Publicación de ${post.businessName}`}
          className="block aspect-[4/3] w-full object-cover"
        />
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-5">
          <button
            type="button"
            className="flex items-center gap-1.5 text-gray-700 transition hover:text-red-500"
          >
            <Heart size={22} strokeWidth={1.8} />
            <span className="text-sm">{post.likes}</span>
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 text-gray-700 transition hover:text-gray-900"
          >
            <MessageCircle size={22} strokeWidth={1.8} />
            <span className="text-sm">{post.comments}</span>
          </button>
        </div>

        <button
          type="button"
          aria-label="Guardar publicación"
          className="text-gray-700 transition hover:text-[#f15a24]"
        >
          <Bookmark size={22} strokeWidth={1.8} />
        </button>
      </div>
    </article>
  );
}