import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";

import CommonDialog from "@/components/common/CommonDialog";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { TextField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { bindField } from "@/lib/form";
import { useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";
import {
  activateFinancialYear,
  createFinancialYear,
  deleteFinancialYear,
  getFinancialYears,
  updateFinancialYear,
} from "@/services/financialYears";
import { financialYearColumns, statusFilter } from "@/utils/constant";

const toDateInputValue = (value) => (value ? `${value}`.slice(0, 10) : "");

const FinancialYearPage = () => {
  const [financialYears, setFinancialYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activatingId, setActivatingId] = useState(null);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedFinancialYear, setSelectedFinancialYear] = useState(null);
  const nameInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      startDate: "",
      endDate: "",
      isActive: false,
    },
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = "Financial year name is required.";
      } else if (values.name.trim().length > 100) {
        errors.name = "Name cannot exceed 100 characters.";
      }
      if (!values.startDate) {
        errors.startDate = "Start date is required.";
      }
      if (!values.endDate) {
        errors.endDate = "End date is required.";
      } else if (values.startDate && values.endDate < values.startDate) {
        errors.endDate = "End date must be on or after the start date.";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      const isEditing = Boolean(selectedFinancialYear);
      const payload = {
        name: values.name.trim(),
        startDate: `${values.startDate}T00:00:00`,
        endDate: `${values.endDate}T00:00:00`,
        isActive: values.isActive,
      };

      setSaving(true);
      showLoader(
        isEditing ? "Updating financial year" : "Creating financial year",
        "Please wait while the financial year is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        const financialYear = selectedFinancialYear
          ? await updateFinancialYear(selectedFinancialYear.id, payload)
          : await createFinancialYear(payload);

        setFinancialYears((previous) =>
          selectedFinancialYear
            ? previous.map((item) =>
                item.id === financialYear.id ? financialYear : item,
              )
            : [financialYear, ...previous],
        );
        setActiveDialog(null);
        setSelectedFinancialYear(null);
        resetForm();
        list.setPage(1);
        showToasts(
          "success",
          isEditing
            ? "Financial year updated successfully."
            : "Financial year created successfully.",
          3000,
        );
      } catch (saveError) {
        handleError(saveError);
      } finally {
        setSaving(false);
        hideLoader();
      }
    },
  });

  useEffect(() => {
    let active = true;

    const loadFinancialYears = async () => {
      setLoading(true);
      try {
        const result = await getFinancialYears();
        if (active) setFinancialYears(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFinancialYears();
    return () => {
      active = false;
    };
  }, []);

  const list = useTableList({
    rows: financialYears,
    columns: financialYearColumns,
    filters: [statusFilter],
  });

  const openCreateDialog = () => {
    setSelectedFinancialYear(null);
    formik.resetForm({
      values: {
        name: "",
        startDate: "",
        endDate: "",
        isActive: false,
      },
    });
    setActiveDialog("form");
  };

  const openEditDialog = (financialYear) => {
    setSelectedFinancialYear(financialYear);
    formik.resetForm({
      values: {
        name: financialYear.name ?? "",
        startDate: toDateInputValue(financialYear.startDate),
        endDate: toDateInputValue(financialYear.endDate),
        isActive: Boolean(financialYear.isActive),
      },
    });
    setActiveDialog("form");
  };

  const handleActivate = async (financialYear) => {
    setActivatingId(financialYear.id);
    showLoader(
      "Activating financial year",
      `Switching the active financial year to ${financialYear.name}.`,
      null,
      { scope: "screen", blocking: true },
    );
    try {
      const activated = await activateFinancialYear(financialYear.id);
      setFinancialYears((previous) =>
        previous.map((item) => ({
          ...item,
          isActive: item.id === activated.id,
        })),
      );
      showToasts("success", "Financial year activated successfully.", 3000);
    } catch (error) {
      handleError(error);
    } finally {
      setActivatingId(null);
      hideLoader();
    }
  };

  const handleDelete = async () => {
    if (!selectedFinancialYear) return;

    setDeleting(true);
    showLoader(
      "Deleting financial year",
      "Please wait while the financial year is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteFinancialYear(selectedFinancialYear.id);
      setFinancialYears((previous) =>
        previous.filter((item) => item.id !== selectedFinancialYear.id),
      );
      setActiveDialog(null);
      setSelectedFinancialYear(null);
      showToasts("success", "Financial year deleted successfully.", 3000);
    } catch (error) {
      handleError(error);
    } finally {
      setDeleting(false);
      hideLoader();
    }
  };

  const closeForm = () => {
    setActiveDialog(null);
    formik.resetForm();
    setSelectedFinancialYear(null);
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="Financial Year"
        subtitle="Manage financial periods and select the active year."
        action={
          <ListActions
            list={list}
            exportName="financial-years"
            addLabel="Add financial year"
            onAdd={openCreateDialog}
            addDisabled={loading || saving || activatingId !== null}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search financial years"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(financialYear) => {
          setSelectedFinancialYear(financialYear);
          setActiveDialog("delete");
        }}
        onActivate={handleActivate}
        activateLabel="Activate financial year"
      />

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedFinancialYear ? "Edit financial year" : "Add financial year"}
        description="Set the period dates and financial year name."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={nameInputRef}
      >
        <TextField ref={nameInputRef} id="financial-year-name" label="Name" required className="md:col-span-2" placeholder="e.g. FY 2026-27" maxLength={100} disabled={saving} {...bindField(formik, "name")} />
        <TextField id="financial-year-start-date" label="Start Date" required type="date" disabled={saving} {...bindField(formik, "startDate")} />
        <TextField id="financial-year-end-date" label="End Date" required type="date" min={formik.values.startDate || undefined} disabled={saving} {...bindField(formik, "endDate")} />
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="financial year"
        description="This financial year will be removed from active records."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default FinancialYearPage;
