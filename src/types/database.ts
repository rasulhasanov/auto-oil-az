export type FuelType = "petrol" | "diesel" | "hybrid" | "lpg";
export type MarketRegion = "US" | "EU" | "Korea" | "Japan" | "China" | "Global";
export type OrderMode = "delivery" | "shop_booking";
export type OrderStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Database {
  public: {
    Tables: {
      vehicles: {
        Row: {
          id: string;
          make: string;
          model: string;
          year_from: number;
          year_to: number;
          generation: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          make: string;
          model: string;
          year_from: number;
          year_to: number;
          generation: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          make?: string;
          model?: string;
          year_from?: number;
          year_to?: number;
          generation?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      engines: {
        Row: {
          id: string;
          vehicle_id: string;
          label: string;
          engine_code: string;
          power_hp: number | null;
          fuel_type: FuelType;
          has_dpf_gpf: boolean | null;
          market: MarketRegion;
          sae_viscosity: string;
          approvals: string[];
          capacity_liters: number;
          oil_filter_pn: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          vehicle_id: string;
          label: string;
          engine_code: string;
          power_hp?: number | null;
          fuel_type: FuelType;
          has_dpf_gpf?: boolean | null;
          market: MarketRegion;
          sae_viscosity: string;
          approvals?: string[];
          capacity_liters: number;
          oil_filter_pn?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          vehicle_id?: string;
          label?: string;
          engine_code?: string;
          power_hp?: number | null;
          fuel_type?: FuelType;
          has_dpf_gpf?: boolean | null;
          market?: MarketRegion;
          sae_viscosity?: string;
          approvals?: string[];
          capacity_liters?: number;
          oil_filter_pn?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "engines_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };
      oils: {
        Row: {
          id: string;
          brand: string;
          product_name: string;
          sae_viscosity: string;
          approvals: string[];
          bottle_size_l: number;
          price_azn: number;
          seller_name: string;
          in_stock: boolean;
          is_verified: boolean;
          is_promoted: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          brand: string;
          product_name: string;
          sae_viscosity: string;
          approvals?: string[];
          bottle_size_l: number;
          price_azn: number;
          seller_name: string;
          in_stock?: boolean;
          is_verified?: boolean;
          is_promoted?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          brand?: string;
          product_name?: string;
          sae_viscosity?: string;
          approvals?: string[];
          bottle_size_l?: number;
          price_azn?: number;
          seller_name?: string;
          in_stock?: boolean;
          is_verified?: boolean;
          is_promoted?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      order_requests: {
        Row: {
          id: string;
          engine_id: string;
          oil_id: string;
          quantity_summary: string;
          customer_phone: string;
          mode: OrderMode;
          status: OrderStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          engine_id: string;
          oil_id: string;
          quantity_summary: string;
          customer_phone: string;
          mode: OrderMode;
          status?: OrderStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          engine_id?: string;
          oil_id?: string;
          quantity_summary?: string;
          customer_phone?: string;
          mode?: OrderMode;
          status?: OrderStatus;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_requests_engine_id_fkey";
            columns: ["engine_id"];
            isOneToOne: false;
            referencedRelation: "engines";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_requests_oil_id_fkey";
            columns: ["oil_id"];
            isOneToOne: false;
            referencedRelation: "oils";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      engine_oil_matches: {
        Row: {
          engine_id: string;
          oil_id: string;
          sae_viscosity: string;
          capacity_liters: number;
          brand: string;
          product_name: string;
          bottle_size_l: number;
          price_azn: number;
          seller_name: string;
          in_stock: boolean;
          is_verified: boolean;
          is_promoted: boolean;
          recommended_bottle_count: number;
          recommended_combo_label: string;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
