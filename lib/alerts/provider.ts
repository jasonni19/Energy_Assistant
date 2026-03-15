export type AlertDelivery = {
  to: string;
  subject?: string;
  message: string;
};

export interface AlertProvider {
  send(delivery: AlertDelivery): Promise<void>;
}

export class ConsoleAlertProvider implements AlertProvider {
  async send(delivery: AlertDelivery) {
    console.log("Mock alert delivery", delivery);
  }
}
