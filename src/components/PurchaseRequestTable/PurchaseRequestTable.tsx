
import type { PurchaseRequest } from "../../types/purchase-request";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  CalendarDays,
  ExternalLink,
  Laptop,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import styles from "./PurchaseRequestTable.module.scss";

interface PurchaseRequestTableProps {
  requests: PurchaseRequest[];
  hasRequests: boolean;
  isLoading: boolean;
  loadError: string;
  sortBy: "name" | "createdAt";
  sortOrder: "asc" | "desc";
  onSort: (field: "name" | "createdAt") => void;
  onRetry: () => void;
  onEdit: (request: PurchaseRequest) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

function PurchaseRequestTable({
  requests,
  hasRequests,
  isLoading,
  loadError,
  sortBy,
  sortOrder,
  onSort,
  onRetry,
  onEdit,
  onDelete,
  onAdd,
}: PurchaseRequestTableProps) {
  const SortIcon = ({
    field,
  }: {
    field: "name" | "createdAt";
  }) => {
    if (sortBy !== field) {
      return <ArrowUpDown size={15} />;
    }

    return sortOrder === "asc" ? (
      <ArrowUp size={15} />
    ) : (
      <ArrowDown size={15} />
    );
  };

  return (
    <div className={styles.requestList}>
      <div className={styles.listToolbar}>
        <div className={styles.sortControls}>
          <button
            type="button"
            className={sortBy === "name" ? styles.sortButtonActive : styles.sortButton}
            onClick={() => onSort("name")}
          >
            По названию
            <SortIcon field="name" />
          </button>

          <button
            type="button"
            className={
              sortBy === "createdAt"
                ? styles.sortButtonActive
                : styles.sortButton
            }
            onClick={() => onSort("createdAt")}
          >
            По дате
            <SortIcon field="createdAt" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className={styles.stateCard} aria-live="polite">
          Загрузка заявок...
        </div>
      ) : loadError ? (
        <div className={styles.stateCard} aria-live="polite">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={onRetry}
            className={styles.retryButton}
          >
            <RefreshCw size={16} />
            Повторить загрузку
          </button>
        </div>
      ) : requests.length > 0 ? (
        <div className={styles.cardsList}>
          {requests.map((request) => (
            <article key={request.id} className={styles.requestCard}>
              <div className={styles.cardHeader}>
                <div className={styles.requestInfo}>
                  <div className={styles.requestIcon}>
                    {request.department === "it" ? (
                      <Laptop size={21} strokeWidth={1.7} />
                    ) : (
                      <Building2 size={21} strokeWidth={1.7} />
                    )}
                  </div>

                  <div className={styles.requestTitle}>
                    <h3>{request.name}</h3>
                    <span
                      className={
                        request.department === "it"
                          ? styles.departmentIt
                          : styles.departmentOffice
                      }
                    >
                      {request.department === "it" ? "IT-оборудование" : "Для офиса"}
                    </span>
                  </div>
                </div>

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.editButton}
                    onClick={() => onEdit(request)}
                    aria-label={`Редактировать заявку: ${request.name}`}
                    title="Редактировать"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    className={styles.deleteButton}
                    onClick={() => onDelete(request.id)}
                    aria-label={`Удалить заявку: ${request.name}`}
                    title="Удалить"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <div className={styles.cardDetails}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Количество</span>
                  <strong>
                    {request.quantity} {request.unit}
                  </strong>
                </div>

                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <CalendarDays size={14} />
                    Дата создания
                  </span>
                  <strong>
                    {new Date(request.createdAt).toLocaleDateString("ru-RU")}
                  </strong>
                </div>

                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Ссылка на товар</span>
                  {request.productUrl ? (
                    <a
                      href={request.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.productLink}
                    >
                      Открыть
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <strong>Не указана</strong>
                  )}
                </div>
              </div>

              {request.comment && (
                <div className={styles.comment}>
                  <span className={styles.detailLabel}>Комментарий</span>
                  <p>{request.comment}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.stateCard}>
          {hasRequests ? (
            <p>По заданным условиям ничего не найдено.</p>
          ) : (
            <>
              <h3>Пока нет ни одной заявки</h3>
              <p>
                Добавь первую заявку, чтобы она появилась в общем списке.
              </p>
              <button
                type="button"
                className={styles.retryButton}
                onClick={onAdd}
              >
                Добавить заявку
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default PurchaseRequestTable;
