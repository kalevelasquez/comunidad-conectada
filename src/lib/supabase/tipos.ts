
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "avisos": {
                  Row: {
                    "autor_id": string | null,"categoria": Database["public"]['Enums']["categoria_aviso"],"creado_en": string,"destacado": boolean,"enviar_correo": boolean,"estado": Database["public"]['Enums']["estado_publicacion"],"fecha": string | null,"id": string,"nota_directiva": string | null,"texto": string,"titulo": string,"urgente": boolean,"vence_el": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"categoria": Database["public"]['Enums']["categoria_aviso"],"creado_en"?: string,"destacado"?: boolean,"enviar_correo"?: boolean,"estado"?: Database["public"]['Enums']["estado_publicacion"],"fecha"?: string | null,"id"?: string,"nota_directiva"?: string | null,"texto": string,"titulo": string,"urgente"?: boolean,"vence_el": string
                  }
                  Update: {
                    "autor_id"?: string | null,"categoria"?: Database["public"]['Enums']["categoria_aviso"],"creado_en"?: string,"destacado"?: boolean,"enviar_correo"?: boolean,"estado"?: Database["public"]['Enums']["estado_publicacion"],"fecha"?: string | null,"id"?: string,"nota_directiva"?: string | null,"texto"?: string,"titulo"?: string,"urgente"?: boolean,"vence_el"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "avisos_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"correos": {
                  Row: {
                    "enviado_en": string | null,"enviar_desde": string,"error": string | null,"estado": Database["public"]['Enums']["estado_correo"],"id": number,"intentos": number,"notificacion_id": string,"tomado_en": string | null,"usuario_id": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "enviado_en"?: string | null,"enviar_desde": string,"error"?: string | null,"estado"?: Database["public"]['Enums']["estado_correo"],"id"?: never,"intentos"?: number,"notificacion_id": string,"tomado_en"?: string | null,"usuario_id": string,"version": number
                  }
                  Update: {
                    "enviado_en"?: string | null,"enviar_desde"?: string,"error"?: string | null,"estado"?: Database["public"]['Enums']["estado_correo"],"id"?: never,"intentos"?: number,"notificacion_id"?: string,"tomado_en"?: string | null,"usuario_id"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "correos_notificacion_id_fkey"
      columns: ["notificacion_id"]
isOneToOne: false
      referencedRelation: "notificaciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "correos_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"eventos": {
                  Row: {
                    "creado_en": string,"id": string,"inicio": string,"lugar": string,"tipo": Database["public"]['Enums']["tipo_evento"],"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: string,"inicio": string,"lugar": string,"tipo": Database["public"]['Enums']["tipo_evento"],"titulo": string
                  }
                  Update: {
                    "creado_en"?: string,"id"?: string,"inicio"?: string,"lugar"?: string,"tipo"?: Database["public"]['Enums']["tipo_evento"],"titulo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"franjas": {
                  Row: {
                    "fin": string,"id": number,"inicio": string
                  }
                  ComputedFields: never
                  Insert: {
                    "fin": string,"id"?: never,"inicio": string
                  }
                  Update: {
                    "fin"?: string,"id"?: never,"inicio"?: string
                  }
                  Relationships: [
                    
                  ]
                },"lugares": {
                  Row: {
                    "creado_en": string,"direccion": string,"dueno_autoriza": boolean,"estado": Database["public"]['Enums']["estado_publicacion"],"horario": string,"id": string,"lat": number,"lng": number,"nombre": string,"nota_directiva": string | null,"propuesto_por": string | null,"revisado_el": string | null,"telefono": string,"tipo": Database["public"]['Enums']["tipo_lugar"]
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"direccion"?: string,"dueno_autoriza"?: boolean,"estado"?: Database["public"]['Enums']["estado_publicacion"],"horario"?: string,"id"?: string,"lat": number,"lng": number,"nombre": string,"nota_directiva"?: string | null,"propuesto_por"?: string | null,"revisado_el"?: string | null,"telefono"?: string,"tipo": Database["public"]['Enums']["tipo_lugar"]
                  }
                  Update: {
                    "creado_en"?: string,"direccion"?: string,"dueno_autoriza"?: boolean,"estado"?: Database["public"]['Enums']["estado_publicacion"],"horario"?: string,"id"?: string,"lat"?: number,"lng"?: number,"nombre"?: string,"nota_directiva"?: string | null,"propuesto_por"?: string | null,"revisado_el"?: string | null,"telefono"?: string,"tipo"?: Database["public"]['Enums']["tipo_lugar"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "lugares_propuesto_por_fkey"
      columns: ["propuesto_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notificaciones": {
                  Row: {
                    "aviso_id": string | null,"clave": string,"creada_en": string,"enlace": string,"id": string,"lugar_id": string | null,"por_correo": boolean,"reserva_id": string | null,"texto": string,"tipo": Database["public"]['Enums']["tipo_notificacion"],"titulo": string,"urgente": boolean,"usuario_id": string | null,"vence_el": string | null,"version": number,"visible": boolean,"guardar_notificacion": undefined | null
                  }
                  ComputedFields: "guardar_notificacion"
                  Insert: {
                    "aviso_id"?: string | null,"clave": string,"creada_en"?: string,"enlace": string,"id"?: string,"lugar_id"?: string | null,"por_correo"?: boolean,"reserva_id"?: string | null,"texto": string,"tipo": Database["public"]['Enums']["tipo_notificacion"],"titulo": string,"urgente"?: boolean,"usuario_id"?: string | null,"vence_el"?: string | null,"version"?: number,"visible"?: boolean
                  }
                  Update: {
                    "aviso_id"?: string | null,"clave"?: string,"creada_en"?: string,"enlace"?: string,"id"?: string,"lugar_id"?: string | null,"por_correo"?: boolean,"reserva_id"?: string | null,"texto"?: string,"tipo"?: Database["public"]['Enums']["tipo_notificacion"],"titulo"?: string,"urgente"?: boolean,"usuario_id"?: string | null,"vence_el"?: string | null,"version"?: number,"visible"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "notificaciones_aviso_id_fkey"
      columns: ["aviso_id"]
isOneToOne: false
      referencedRelation: "avisos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notificaciones_lugar_id_fkey"
      columns: ["lugar_id"]
isOneToOne: false
      referencedRelation: "lugares"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notificaciones_reserva_id_fkey"
      columns: ["reserva_id"]
isOneToOne: false
      referencedRelation: "reservas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notificaciones_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "acepto_datos_en": string | null,"creado_en": string,"id": string,"nombre": string,"rol": Database["public"]['Enums']["rol_usuario"],"telefono": string
                  }
                  ComputedFields: never
                  Insert: {
                    "acepto_datos_en"?: string | null,"creado_en"?: string,"id": string,"nombre"?: string,"rol"?: Database["public"]['Enums']["rol_usuario"],"telefono"?: string
                  }
                  Update: {
                    "acepto_datos_en"?: string | null,"creado_en"?: string,"id"?: string,"nombre"?: string,"rol"?: Database["public"]['Enums']["rol_usuario"],"telefono"?: string
                  }
                  Relationships: [
                    
                  ]
                },"preferencias": {
                  Row: {
                    "baja_token": string,"correo_avisos": boolean | null,"notificaciones_vistas_en": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "baja_token"?: string,"correo_avisos"?: boolean | null,"notificaciones_vistas_en": string,"usuario_id": string
                  }
                  Update: {
                    "baja_token"?: string,"correo_avisos"?: boolean | null,"notificaciones_vistas_en"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "preferencias_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reservas": {
                  Row: {
                    "contacto_nombre": string | null,"contacto_telefono": string | null,"creada_en": string,"estado": Database["public"]['Enums']["estado_reserva"],"id": string,"motivo": Database["public"]['Enums']["motivo_reserva"],"nota_directiva": string | null,"periodo": unknown,"revisada_en": string | null,"revisada_por": string | null,"usuario_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "contacto_nombre"?: string | null,"contacto_telefono"?: string | null,"creada_en"?: string,"estado"?: Database["public"]['Enums']["estado_reserva"],"id"?: string,"motivo": Database["public"]['Enums']["motivo_reserva"],"nota_directiva"?: string | null,"periodo": unknown,"revisada_en"?: string | null,"revisada_por"?: string | null,"usuario_id"?: string | null
                  }
                  Update: {
                    "contacto_nombre"?: string | null,"contacto_telefono"?: string | null,"creada_en"?: string,"estado"?: Database["public"]['Enums']["estado_reserva"],"id"?: string,"motivo"?: Database["public"]['Enums']["motivo_reserva"],"nota_directiva"?: string | null,"periodo"?: unknown,"revisada_en"?: string | null,"revisada_por"?: string | null,"usuario_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reservas_revisada_por_fkey"
      columns: ["revisada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_usuario_id_fkey"
      columns: ["usuario_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "asignar_rol":
{ Args: { "nuevo": Database["public"]['Enums']["rol_usuario"],"perfil": string }; Returns: undefined
                           },
"cancelar_reserva":
{ Args: { "reserva": string }; Returns: undefined
                           },
"cerrar_correos":
{ Args: { "resultados": Json }; Returns: undefined
                           },
"contar_no_vistas":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"darse_de_baja":
{ Args: { "token": string }; Returns: boolean
                           },
"describir_hora":
{ Args: { "momento": string }; Returns: string
                           },
"es_directiva":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"guardar_correo_avisos":
{ Args: { "acepta": boolean }; Returns: undefined
                           },
"guardar_notificacion":
{ Args: { "n": Omit<Database["public"]['Tables']["notificaciones"]['Row'], Database["public"]['Tables']["notificaciones"]['ComputedFields']> }; Returns: undefined
                           },
"guardar_perfil":
{ Args: { "acepta": boolean,"nuevo_nombre": string,"nuevo_telefono": string }; Returns: undefined
                           },
"horarios_ocupados":
{ Args: { "desde": string,"hasta": string }; Returns: {
              "es_mia": boolean,"estado": Database["public"]['Enums']["estado_reserva"],"fin": string,"inicio": string,"motivo": Database["public"]['Enums']["motivo_reserva"]
            }[]
                           },
"hoy_local":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"marcar_vistas":
{ Args: { "hasta": string }; Returns: undefined
                           },
"perfil_completo":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"tomar_correos":
{ Args: { "lote": number,"maximo_diario": number }; Returns: {
              "baja_token": string,"correo": string,"enlace": string,"id": number,"nombre": string,"texto": string,"tipo": Database["public"]['Enums']["tipo_notificacion"],"titulo": string,"urgente": boolean
            }[]
                           }
          }
          Enums: {
            "categoria_aviso": "Servicios"|"Comunidad"|"Ventas","estado_correo": "pendiente"|"enviando"|"enviado"|"fallido","estado_publicacion": "pendiente"|"aprobado"|"rechazado"|"retirado","estado_reserva": "pendiente"|"aprobada"|"rechazada"|"cancelada","motivo_reserva": "Partido"|"Entreno"|"Torneo"|"Evento comunal"|"Mantenimiento","rol_usuario": "vecino"|"directiva","tipo_evento": "Partido"|"Actividad","tipo_lugar": "negocio"|"punto","tipo_notificacion": "aviso"|"respuesta"|"revision"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "categoria_aviso": ["Servicios", "Comunidad", "Ventas"],"estado_correo": ["pendiente", "enviando", "enviado", "fallido"],"estado_publicacion": ["pendiente", "aprobado", "rechazado", "retirado"],"estado_reserva": ["pendiente", "aprobada", "rechazada", "cancelada"],"motivo_reserva": ["Partido", "Entreno", "Torneo", "Evento comunal", "Mantenimiento"],"rol_usuario": ["vecino", "directiva"],"tipo_evento": ["Partido", "Actividad"],"tipo_lugar": ["negocio", "punto"],"tipo_notificacion": ["aviso", "respuesta", "revision"]
          }
        }
} as const
