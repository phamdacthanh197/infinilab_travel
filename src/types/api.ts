/** Status of package */
export enum ENUM_COMMON_STATUS {
  Active = 'active',
  Inactive = 'inactive',
  Pending = 'pending',
}

export enum ENUM_GENDER {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

export enum TaskState {
  Active = 'active',     // Hoạt động
  Pending = 'pending',   // Chờ duyệt
}

export interface DocumentResponseDto {
  name: string;
  _id: string;
  url: string;
  size: number;
}


