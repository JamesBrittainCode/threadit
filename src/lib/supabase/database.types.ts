export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string | null;
          bio: string | null;
          avatar_path: string | null;
          banner_path: string | null;
          karma: number;
          cake_day: string;
          is_profile_public: boolean;
          is_saved_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string; username: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      communities: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          visibility: "public" | "restricted" | "private";
          icon_path: string | null;
          banner_path: string | null;
          is_nsfw: boolean;
          created_by: string;
          member_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["communities"]["Row"]> & {
          slug: string;
          name: string;
          created_by: string;
        };
        Update: Partial<Database["public"]["Tables"]["communities"]["Row"]>;
        Relationships: [];
      };
      community_members: {
        Row: { community_id: string; user_id: string; created_at: string };
        Insert: { community_id: string; user_id: string };
        Update: Partial<{ community_id: string; user_id: string }>;
        Relationships: [];
      };
      community_roles: {
        Row: { community_id: string; user_id: string; role: "owner" | "moderator"; created_at: string };
        Insert: { community_id: string; user_id: string; role: "owner" | "moderator" };
        Update: Partial<{ role: "owner" | "moderator" }>;
        Relationships: [];
      };
      community_rules: {
        Row: { id: string; community_id: string; title: string; description: string | null; position: number; created_at: string };
        Insert: { community_id: string; title: string; description?: string | null; position?: number };
        Update: Partial<{ title: string; description: string | null; position: number }>;
        Relationships: [];
      };
      posts: {
        Row: {
          id: number;
          community_id: string;
          author_id: string;
          type: "text" | "link" | "image" | "poll";
          title: string;
          body: string | null;
          url: string | null;
          image_path: string | null;
          is_nsfw: boolean;
          is_spoiler: boolean;
          is_locked: boolean;
          is_removed: boolean;
          removed_reason: string | null;
          pinned_at: string | null;
          scheduled_at: string | null;
          score: number;
          upvotes: number;
          downvotes: number;
          comment_count: number;
          hot_rank: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["posts"]["Row"]> & {
          community_id: string;
          author_id: string;
          type: "text" | "link" | "image" | "poll";
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["posts"]["Row"]>;
        Relationships: [];
      };
      post_votes: {
        Row: { post_id: number; user_id: string; value: -1 | 1; created_at: string };
        Insert: { post_id: number; user_id: string; value: -1 | 1 };
        Update: Partial<{ value: -1 | 1 }>;
        Relationships: [];
      };
      comments: {
        Row: {
          id: number;
          post_id: number;
          author_id: string;
          parent_id: number | null;
          body: string;
          depth: number;
          path: string;
          is_removed: boolean;
          removed_reason: string | null;
          score: number;
          upvotes: number;
          downvotes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["comments"]["Row"]> & {
          post_id: number;
          author_id: string;
          body: string;
          path: string;
        };
        Update: Partial<Database["public"]["Tables"]["comments"]["Row"]>;
        Relationships: [];
      };
      comment_votes: {
        Row: { comment_id: number; user_id: string; value: -1 | 1; created_at: string };
        Insert: { comment_id: number; user_id: string; value: -1 | 1 };
        Update: Partial<{ value: -1 | 1 }>;
        Relationships: [];
      };
      saved_items: {
        Row: { user_id: string; post_id: number | null; comment_id: number | null; created_at: string };
        Insert: { user_id: string; post_id?: number | null; comment_id?: number | null };
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: number;
          recipient_id: string;
          actor_id: string;
          type: "reply" | "mention" | "mod" | "system";
          post_id: number | null;
          comment_id: number | null;
          community_id: string | null;
          title: string | null;
          body: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notifications"]["Row"]> & {
          recipient_id: string;
          actor_id: string;
          type: "reply" | "mention" | "mod" | "system";
        };
        Update: Partial<{ is_read: boolean }>;
        Relationships: [];
      };
      messages: {
        Row: {
          id: number;
          sender_id: string;
          recipient_id: string;
          body: string;
          created_at: string;
          read_at: string | null;
        };
        Insert: { sender_id: string; recipient_id: string; body: string };
        Update: Partial<{ read_at: string | null }>;
        Relationships: [];
      };
      moderation_actions: {
        Row: {
          id: number;
          community_id: string | null;
          actor_id: string;
          action: string;
          post_id: number | null;
          comment_id: number | null;
          target_user_id: string | null;
          details: Json | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["moderation_actions"]["Row"]> & { actor_id: string; action: string };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      community_visibility: "public" | "restricted" | "private";
      community_role: "owner" | "moderator";
      post_type: "text" | "link" | "image" | "poll";
      notification_type: "reply" | "mention" | "mod" | "system";
    };
    CompositeTypes: Record<string, never>;
  };
};
