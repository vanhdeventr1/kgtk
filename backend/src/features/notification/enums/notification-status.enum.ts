enum NotificationStatus {
  PENDING = 0,
  SENT = 1,
  FAILED = 2,
}

export const getNotificationStatusLabel = (
  notificationStatus: NotificationStatus,
) => {
  switch (notificationStatus) {
    case NotificationStatus.PENDING:
      return "Pending";
    case NotificationStatus.SENT:
      return "Sent";
    case NotificationStatus.FAILED:
      return "Failed";
    default:
      return "Unknown";
  }
};

export const getNotificationStatusEnums = () => {
  const enums = Object.entries(NotificationStatus);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getNotificationStatusLabel(+value),
      });
    }
  }
  return result;
};
export default NotificationStatus;
