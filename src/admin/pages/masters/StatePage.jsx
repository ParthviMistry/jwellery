import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";

import { Select } from "@/components/ui/select";
import CommonDialog from "@/components/common/CommonDialog";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { SelectField, TextField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { bindField, bindSelect } from "@/lib/form";
import { useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";
import { getCountries } from "@/services/countries";
import {
  createState,
  deleteState,
  getStates,
  updateState,
} from "@/services/states";
import { stateColumns } from "@/utils/constant";

const StatePage = () => {
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedState, setSelectedState] = useState(null);

  const stateNameInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const formik = useFormik({
    initialValues: { name: "", alias: "", countryId: "" },
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = "State name is required.";
      }
      if (!values.countryId) {
        errors.countryId = "Please select a country.";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      const isEditing = Boolean(selectedState);
      const payload = {
        name: values.name.trim(),
        alias: values.alias.trim(),
        countryId: Number(values.countryId),
      };

      setSaving(true);
      showLoader(
        isEditing ? "Updating state" : "Creating state",
        "Please wait while the state is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        const state = selectedState
          ? await updateState(selectedState.id, payload)
          : await createState(payload);

        setStates((previous) =>
          selectedState
            ? previous.map((item) => (item.id === state.id ? state : item))
            : [state, ...previous],
        );
        setActiveDialog(null);
        setSelectedState(null);
        resetForm();
        list.setPage(1);
        showToasts(
          "success",
          isEditing
            ? "State updated successfully."
            : "State created successfully.",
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

    const loadStates = async () => {
      setLoading(true);
      try {
        const result = await getStates();
        if (active) setStates(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    const loadCountries = async () => {
      setCountriesLoading(true);
      try {
        const result = await getCountries();
        if (active) setCountries(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setCountriesLoading(false);
      }
    };

    loadStates();
    loadCountries();

    return () => {
      active = false;
    };
  }, []);

  const list = useTableList({
    rows: states,
    columns: stateColumns,
    filters: [
      { id: "country", label: "Country", value: (state) => state.countryName },
    ],
  });

  const openCreateDialog = () => {
    setSelectedState(null);
    formik.resetForm({ values: { name: "", alias: "", countryId: "" } });
    setActiveDialog("form");
  };

  const openEditDialog = (state) => {
    setSelectedState(state);
    formik.resetForm({
      values: {
        name: state.name ?? "",
        alias: state.alias ?? "",
        countryId: `${state.countryId ?? ""}`,
      },
    });
    setActiveDialog("form");
  };

  const handleDelete = async () => {
    if (!selectedState) return;

    setDeleting(true);
    showLoader(
      "Deleting state",
      "Please wait while the state is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteState(selectedState.id);
      setStates((previous) =>
        previous.filter((state) => state.id !== selectedState.id),
      );
      setActiveDialog(null);
      setSelectedState(null);
      showToasts("success", "State deleted successfully.", 3000);
    } catch (deleteError) {
      handleError(deleteError);
    } finally {
      setDeleting(false);
      hideLoader();
    }
  };

  const closeForm = () => {
    setActiveDialog(null);
    formik.resetForm();
    setSelectedState(null);
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="State"
        subtitle="Manage state master values by country."
        action={
          <ListActions
            list={list}
            exportName="states"
            addLabel="Add state"
            onAdd={openCreateDialog}
            addDisabled={loading || saving}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search states"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(state) => {
          setSelectedState(state);
          setActiveDialog("delete");
        }}
      />

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedState ? "Edit state" : "Add state"}
        description="Enter the state name, alias, and its country."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={stateNameInputRef}
        submitDisabled={countries.length === 0}
      >
        <TextField
          ref={stateNameInputRef}
          id="state-name"
          label="Name"
          required
          placeholder="e.g. Gujarat"
          {...bindField(formik, "name")}
        />
        <TextField
          id="state-alias"
          label="Alias"
          placeholder="e.g. GJ"
          {...bindField(formik, "alias")}
        />
        <SelectField
          id="state-country"
          label="Country"
          required
          className="md:col-span-2"
          placeholder={
            countriesLoading ? "Loading countries…" : "Select a country"
          }
          disabled={countriesLoading || saving}
          options={countries.map((country) => ({
            value: String(country.id),
            label: country.name,
          }))}
          hint={
            !countriesLoading && countries.length === 0
              ? "No countries are available. Add a country before creating a state."
              : undefined
          }
          {...bindSelect(formik, "countryId")}
        />
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="state"
        description="This state will be removed from active records."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default StatePage;
