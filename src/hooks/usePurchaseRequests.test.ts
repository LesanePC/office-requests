// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { usePurchaseRequests } from "./usePurchaseRequests";
import type { PurchaseRequest } from "../types/purchase-request";
import { purchaseRequestService } from "../services/purchase-request-service-instance";

vi.mock("../services/purchase-request-service-instance", () => ({
  purchaseRequestService: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const mockRequests: PurchaseRequest[] = [
  {
    id: "1",
    name: "Монитор",
    quantity: 2,
    unit: "шт.",
    department: "it",
    productUrl: null,
    comment: null,
    createdBy: "Евгений",
    createdAt: "2026-10-27T10:00:00.000Z",
    updatedAt: "2026-10-27T10:00:00.000Z",
  },
  {
    id: "2",
    name: "Кресло",
    quantity: 1,
    unit: "шт.",
    department: "office",
    productUrl: null,
    comment: null,
    createdBy: "Евгений",
    createdAt: "2026-10-28T10:00:00.000Z",
    updatedAt: "2026-10-28T10:00:00.000Z",
  },
];

beforeEach(() => {
  vi.clearAllMocks();
});

describe("usePurchaseRequests", () => {
  it("имеет начальное состояние загрузки", () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);

    const { result } = renderHook(() => usePurchaseRequests());

    expect(result.current.requests).toEqual([]);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.loadError).toBe("");
  });

  it("успешно загружает список заявок", async () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.requests).toEqual(mockRequests);
    expect(result.current.loadError).toBe("");
    expect(purchaseRequestService.getAll).toHaveBeenCalledTimes(1);
  });
  it("обрабатывает ошибку загрузки заявок", async () => {
    vi.mocked(purchaseRequestService.getAll).mockRejectedValue(
      new Error("Ошибка сервера"),
    );

    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.requests).toEqual([]);
    expect(result.current.loadError).toBe(
      "Не удалось загрузить заявки. Попробуй ещё раз.",
    );

    consoleErrorSpy.mockRestore();
  });
  it("повторно загружает обновлённый список заявок", async () => {
    const updatedRequests: PurchaseRequest[] = [
      ...mockRequests,
      {
        id: "3",
        name: "Клавиатура",
        quantity: 3,
        unit: "шт.",
        department: "it",
        productUrl: null,
        comment: null,
        createdBy: "Евгений",
        createdAt: "2026-10-29T10:00:00.000Z",
        updatedAt: "2026-10-29T10:00:00.000Z",
      },
    ];

    vi.mocked(purchaseRequestService.getAll)
      .mockResolvedValueOnce(mockRequests)
      .mockResolvedValueOnce(updatedRequests);

    const { result } = renderHook(() => usePurchaseRequests());

    // Ждём завершения первой загрузки.
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Запускаем повторную загрузку.
    await act(async () => {
      await result.current.loadRequests();
    });

    expect(result.current.requests).toEqual(updatedRequests);
    expect(result.current.loadError).toBe("");
    expect(purchaseRequestService.getAll).toHaveBeenCalledTimes(2);
  });
  it("создаёт новую заявку и добавляет её в список", async () => {
    const newRequest: PurchaseRequest = {
      id: "3",
      name: "Клавиатура",
      quantity: 3,
      unit: "шт.",
      department: "it",
      productUrl: null,
      comment: null,
      createdBy: "Евгений",
      createdAt: "2026-10-29T10:00:00.000Z",
      updatedAt: "2026-10-29T10:00:00.000Z",
    };

    const createDto = {
      name: "Клавиатура",
      quantity: 3,
      unit: "шт.",
      department: "it" as const,
      productUrl: null,
      comment: null,
    };

    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.create).mockResolvedValue(newRequest);

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.createRequest(createDto);
    });

    expect(result.current.requests).toEqual([...mockRequests, newRequest]);
    expect(purchaseRequestService.create).toHaveBeenCalledWith(createDto);
    expect(purchaseRequestService.create).toHaveBeenCalledTimes(1);
  });
  it("обновляет существующую заявку в списке", async () => {
    const updatedRequest: PurchaseRequest = {
      ...mockRequests[0],
      name: "Монитор 27 дюймов",
      quantity: 3,
      updatedAt: "2026-10-30T10:00:00.000Z",
    };

    const updateDto = {
      name: "Монитор 27 дюймов",
      quantity: 3,
    };

    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.update).mockResolvedValue(updatedRequest);

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.updateRequest("1", updateDto);
    });

    expect(result.current.requests).toEqual([updatedRequest, mockRequests[1]]);
    expect(purchaseRequestService.update).toHaveBeenCalledWith("1", updateDto);
    expect(purchaseRequestService.update).toHaveBeenCalledTimes(1);
  });
  it("удаляет заявку из списка", async () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.remove).mockResolvedValue(undefined);

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.deleteRequest("1");
    });

    expect(result.current.requests).toEqual([mockRequests[1]]);
    expect(purchaseRequestService.remove).toHaveBeenCalledWith("1");
    expect(purchaseRequestService.remove).toHaveBeenCalledTimes(1);
  });
  it("не добавляет заявку в список, если создание завершилось ошибкой", async () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.create).mockRejectedValue(
      new Error("Ошибка создания"),
    );

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const createDto = {
      name: "Клавиатура",
      quantity: 3,
      unit: "шт.",
      department: "it" as const,
      productUrl: null,
      comment: null,
    };

    await act(async () => {
      await expect(result.current.createRequest(createDto)).rejects.toThrow(
        "Ошибка создания",
      );
    });

    expect(result.current.requests).toEqual(mockRequests);
  });
  it("не обновляет заявку в списке, если обновление завершилось ошибкой", async () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.update).mockRejectedValue(
      new Error("Ошибка обновления"),
    );

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const updateDto = {
      name: "Монитор 27 дюймов",
      quantity: 3,
    };

    await act(async () => {
      await expect(
        result.current.updateRequest("1", updateDto),
      ).rejects.toThrow("Ошибка обновления");
    });

    expect(result.current.requests).toEqual(mockRequests);
  });
  it("не удаляет заявку из списка, если удаление завершилось ошибкой", async () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.remove).mockRejectedValue(
      new Error("Ошибка удаления"),
    );

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await expect(result.current.deleteRequest("1")).rejects.toThrow(
        "Ошибка удаления",
      );
    });

    expect(result.current.requests).toEqual(mockRequests);
  });
  it("не удаляет заявку из списка, если удаление завершилось ошибкой", async () => {
    vi.mocked(purchaseRequestService.getAll).mockResolvedValue(mockRequests);
    vi.mocked(purchaseRequestService.remove).mockRejectedValue(
      new Error("Ошибка сервера"),
    );

    const { result } = renderHook(() => usePurchaseRequests());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await expect(result.current.deleteRequest("1")).rejects.toThrow(
        "Ошибка сервера",
      );
    });

    expect(result.current.requests).toEqual(mockRequests);
    expect(purchaseRequestService.remove).toHaveBeenCalledWith("1");
  });
});
