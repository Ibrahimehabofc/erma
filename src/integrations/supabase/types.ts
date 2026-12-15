export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          details: string
          id: string
          listing_id: string | null
          listing_name: string
          new_price: number | null
          old_price: number | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: string
          id?: string
          listing_id?: string | null
          listing_name: string
          new_price?: number | null
          old_price?: number | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: string
          id?: string
          listing_id?: string | null
          listing_name?: string
          new_price?: number | null
          old_price?: number | null
        }
        Relationships: []
      }
      artworks: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          image_url: string | null
          name: string
          profession: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name: string
          profession?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name?: string
          profession?: string
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      constitution_articles: {
        Row: {
          body: string
          chapter: string
          created_at: string
          id: string
          kind: string
          number: number
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          chapter?: string
          created_at?: string
          id?: string
          kind?: string
          number?: number
          title?: string
        }
        Update: {
          body?: string
          chapter?: string
          created_at?: string
          id?: string
          kind?: string
          number?: number
          title?: string
        }
        Relationships: []
      }
      daily_claims: {
        Row: {
          claim_date: string
          coins: number
          created_at: string
          day_number: number
          id: string
          item_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claim_date: string
          coins: number
          created_at?: string
          day_number: number
          id?: string
          item_name?: string | null
          user_id: string
        }
        Update: {
          claim_date?: string
          coins?: number
          created_at?: string
          day_number?: number
          id?: string
          item_name?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_rewards: {
        Row: {
          coins: number
          day: number
          item_id: string | null
        }
        ComputedFields: never
        Insert: {
          coins: number
          day: number
          item_id?: string | null
        }
        Update: {
          coins?: number
          day?: number
          item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_rewards_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_sends: {
        Row: {
          charisma: number
          created_at: string
          gift_emoji: string
          gift_id: string | null
          gift_name: string
          id: string
          quantity: number
          recipient_id: string
          recipient_name: string
          sender_id: string
          sender_name: string
          total: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          charisma: number
          created_at?: string
          gift_emoji: string
          gift_id?: string | null
          gift_name: string
          id?: string
          quantity: number
          recipient_id: string
          recipient_name: string
          sender_id: string
          sender_name: string
          total: number
          unit_price: number
        }
        Update: {
          charisma?: number
          created_at?: string
          gift_emoji?: string
          gift_id?: string | null
          gift_name?: string
          id?: string
          quantity?: number
          recipient_id?: string
          recipient_name?: string
          sender_id?: string
          sender_name?: string
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "gift_sends_gift_id_fkey"
            columns: ["gift_id"]
            isOneToOne: false
            referencedRelation: "gifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_sends_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_sends_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gifts: {
        Row: {
          active: boolean
          category: string
          created_at: string
          emoji: string
          id: string
          name: string
          price: number
          sort: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          created_at?: string
          emoji?: string
          id?: string
          name: string
          price: number
          sort?: number
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          emoji?: string
          id?: string
          name?: string
          price?: number
          sort?: number
        }
        Relationships: []
      }
      inventory: {
        Row: {
          created_at: string
          id: string
          item_id: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      levels: {
        Row: {
          charisma_required: number
          icon: string
          level: number
          name: string
        }
        ComputedFields: never
        Insert: {
          charisma_required?: number
          icon: string
          level: number
          name: string
        }
        Update: {
          charisma_required?: number
          icon?: string
          level?: number
          name?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          area: string | null
          created_at: string
          created_by: string | null
          description: string
          ends_at: string | null
          highest_bid: number | null
          id: string
          id_number: string | null
          image_url: string | null
          item_kind: string | null
          location: string | null
          name: string
          price: number
          section: string
          status: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          highest_bid?: number | null
          id?: string
          id_number?: string | null
          image_url?: string | null
          item_kind?: string | null
          location?: string | null
          name: string
          price?: number
          section: string
          status?: string
          tier?: string
        }
        Update: {
          area?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          highest_bid?: number | null
          id?: string
          id_number?: string | null
          image_url?: string | null
          item_kind?: string | null
          location?: string | null
          name?: string
          price?: number
          section?: string
          status?: string
          tier?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          created_at: string
          hidden_for_recipient: boolean
          hidden_for_sender: boolean
          id: string
          image_url: string | null
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          hidden_for_recipient?: boolean
          hidden_for_sender?: boolean
          id?: string
          image_url?: string | null
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          hidden_for_recipient?: boolean
          hidden_for_sender?: boolean
          id?: string
          image_url?: string | null
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_item_id: string | null
          avatar_url: string | null
          banned_permanent: boolean
          banned_until: string | null
          charisma: number
          coins: number
          created_at: string
          decoration_id: string | null
          frame_id: string | null
          id: string
          last_seen: string | null
          level: number
          muted_until: string | null
          title_id: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_item_id?: string | null
          avatar_url?: string | null
          banned_permanent?: boolean
          banned_until?: string | null
          charisma?: number
          coins?: number
          created_at?: string
          decoration_id?: string | null
          frame_id?: string | null
          id: string
          last_seen?: string | null
          level?: number
          muted_until?: string | null
          title_id?: string | null
          username: string
        }
        Update: {
          avatar_item_id?: string | null
          avatar_url?: string | null
          banned_permanent?: boolean
          banned_until?: string | null
          charisma?: number
          coins?: number
          created_at?: string
          decoration_id?: string | null
          frame_id?: string | null
          id?: string
          last_seen?: string | null
          level?: number
          muted_until?: string | null
          title_id?: string | null
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_avatar_item_id_fkey"
            columns: ["avatar_item_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_decoration_id_fkey"
            columns: ["decoration_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_frame_id_fkey"
            columns: ["frame_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_title_id_fkey"
            columns: ["title_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reported_id: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reported_id: string
          reporter_id?: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reported_id?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reported_id_fkey"
            columns: ["reported_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      store_items: {
        Row: {
          active: boolean
          created_at: string
          daily_offer: boolean
          icon: string
          id: string
          kind: string
          limited: boolean
          name: string
          price: number
          sale_price: number | null
          sort: number
          stock: number | null
          style: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          daily_offer?: boolean
          icon?: string
          id?: string
          kind: string
          limited?: boolean
          name: string
          price?: number
          sale_price?: number | null
          sort?: number
          stock?: number | null
          style?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          daily_offer?: boolean
          icon?: string
          id?: string
          kind?: string
          limited?: boolean
          name?: string
          price?: number
          sale_price?: number | null
          sort?: number
          stock?: number | null
          style?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          balance_after: number
          charisma_delta: number
          created_at: string
          id: string
          kind: string
          note: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          balance_after: number
          charisma_delta?: number
          created_at?: string
          id?: string
          kind: string
          note?: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          charisma_delta?: number
          created_at?: string
          id?: string
          kind?: string
          note?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          is_owner: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_owner?: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          is_owner?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _require_member: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_item_id: string | null
          avatar_url: string | null
          banned_permanent: boolean
          banned_until: string | null
          charisma: number
          coins: number
          created_at: string
          decoration_id: string | null
          frame_id: string | null
          id: string
          last_seen: string | null
          level: number
          muted_until: string | null
          title_id: string | null
          username: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _require_owner: { Args: Record<PropertyKey, never>; Returns: undefined }
      buy_item: { Args: { _item_id: string }; Returns: Json }
      claim_daily_reward: { Args: Record<PropertyKey, never>; Returns: Json }
      daily_status: { Args: Record<PropertyKey, never>; Returns: Json }
      delete_conversation: { Args: { _other: string }; Returns: undefined }
      ensure_profile: { Args: Record<PropertyKey, never>; Returns: undefined }
      equip_item: {
        Args: { _item_id: string; _on: boolean }
        Returns: undefined
      }
      gift_bag: {
        Args: { _user: string }
        Returns: {
          charisma: number
          gift_emoji: string
          gift_name: string
          quantity: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      heartbeat: { Args: Record<PropertyKey, never>; Returns: undefined }
      is_owner: { Args: { _user_id: string }; Returns: boolean }
      level_for: { Args: { _charisma: number }; Returns: number }
      list_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          is_admin: boolean
          is_owner: boolean
          user_id: string
        }[]
      }
      mark_read: { Args: { _other: string }; Returns: undefined }
      my_conversations: {
        Args: Record<PropertyKey, never>
        Returns: {
          last_at: string
          last_body: string
          last_image: boolean
          last_mine: boolean
          other_id: string
          unread: number
        }[]
      }
      owner_adjust_coins: {
        Args: { _delta: number; _note: string; _user: string }
        Returns: number
      }
      owner_set_ban: {
        Args: { _permanent: boolean; _until: string; _user: string }
        Returns: undefined
      }
      owner_set_charisma: {
        Args: { _user: string; _value: number }
        Returns: undefined
      }
      owner_set_mute: {
        Args: { _until: string; _user: string }
        Returns: undefined
      }
      owner_update_member: {
        Args: { _clear_avatar: boolean; _user: string; _username: string }
        Returns: undefined
      }
      send_gift: {
        Args: { _gift_id: string; _quantity: number; _recipient: string }
        Returns: Json
      }
      send_message: {
        Args: { _body: string; _image_url: string; _recipient: string }
        Returns: string
      }
      set_admin: {
        Args: { _make: boolean; _user_id: string }
        Returns: undefined
      }
      update_my_profile: {
        Args: { _avatar_url: string; _username: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
