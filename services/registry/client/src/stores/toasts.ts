import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ToastType = 'success' | 'info' | 'error';

export type ToastMessage = {
  type?: ToastType;
  text: string;
  timeout?: number;
};

export type PromisedToastMessage<Type> = ToastMessage & {
  promise: Promise<Type>;
  success: (data: Type) => Omit<ToastMessage, 'type'>;
  error: (error: Error) => Omit<ToastMessage, 'type'>;
};

export type ToastMessageState = (ToastMessage &
  // oxlint-disable-next-line typescript/no-explicit-any - We don't really care about content from here
  Partial<PromisedToastMessage<any>>) & { id: number };

export const useToastsStore = defineStore('toasts', () => {
  let lastId = 0;

  const messages = ref<ToastMessageState[]>([]);

  /**
   * Show a toast message in the app
   *
   * @param msg - Message definition
   */
  function addToast<Type = unknown>(
    msg: ToastMessage | PromisedToastMessage<Type>
  ): void {
    lastId += 1;

    messages.value.push(
      Object.assign(msg, {
        id: lastId,
      })
    );
  }

  return {
    addToast,
    messages,
  };
});
