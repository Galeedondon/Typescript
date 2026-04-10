export interface CataasTopic {
  /** 貓咪圖片的唯一 ID */
  id: string;

  /** 這張圖片的標籤陣列（例如：cute, black, male 等） */
  tags: string[];

  /** 這張圖片建立的時間（ISO 8601 格式） */
  created_at: string;

  /** 貓咪圖片的完整網址（可直接用在 <img> 或發送到 MQTT） */
  url: string;

  /** 圖片檔案類型（通常是 "image/png" 或 "image/jpeg"） */
  mimetype: string;
}

export interface MQTTConfig {
  brokerUrl: string;
  clientId: string;
  username: string;
  password: string;
}