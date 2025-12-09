import { ENUM_GENDER, TaskState } from '@/types/api';

export function formatGender(gender?: ENUM_GENDER | null): string {
  switch (gender) {
    case ENUM_GENDER.Male:
      return 'Nam';
    case ENUM_GENDER.Female:
      return 'Nữ';
    case ENUM_GENDER.Other:
      return 'Khác';
    default:
      return '';
  }
}

export function formatTaskStatus(taskStatus?: TaskState | null): string {
  switch (taskStatus) {
    case TaskState.Active:
      return 'Hoạt động';
    case TaskState.Pending:
      return 'Chờ duyệt';
    default:
      return '';
  }
}
