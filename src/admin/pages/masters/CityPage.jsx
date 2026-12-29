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
import {
  createCity,
  deleteCity,
  getCities,
  updateCity,
} from "@/services/cities";
import { getStates } from "@/services/states";
import { cityColumns } from "@/utils/constant";

const CityPage = () => {
  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statesLoading, setStatesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);

  const cityNameInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const formik = useFormik({
    initialValues: { name: "", stateId: "" },
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = "City name is required.";
      } else if (values.name.trim().length > 100) {
        errors.name = "City name cannot exceed 100 characters.";
      }
      if (!values.stateId) {
        errors.stateId = "Please select a state.";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      const isEditing = Boolean(selectedCity);
      const payload = {
        name: values.name.trim(),
        stateId: Number(values.stateId),
      };

      setSaving(true);
      showLoader(
        isEditing ? "Updating city" : "Creating city",
        "Please wait while the city is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        const city = selectedCity
          ? await updateCity(selectedCity.id, payload)
          : await createCity(payload);

        setCities((previous) =>
          selectedCity
            ? previous.map((item) => (item.id === city.id ? city : item))
            : [city, ...previous],
        );
        setActiveDialog(null);
        setSelectedCity(null);
        resetForm();
        list.setPage(1);
        showToasts(
          "success",
          isEditing
            ? "City updated successfully."
            : "City created successfully.",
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

    const loadCities = async () => {
      setLoading(true);
      try {
        const result = await getCities();
        if (active) setCities(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    const loadStates = async () => {
      setStatesLoading(true);
      try {
        const result = await getStates();
        if (active) setStates(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setStatesLoading(false);
      }
    };

    loadCities();
    loadStates();

    return () => {
      active = false;
    };
  }, []);

  const list = useTableList({
    rows: cities,
    columns: cityColumns,
    filters: [
      { id: "state", label: "State", value: (city) => city.stateName },
      { id: "country", label: "Country", value: (city) => city.countryName },
    ],
  });

  const openCreateDialog = () => {
    setSelectedCity(null);
    formik.resetForm({ values: { name: "", stateId: "" } });
    setActiveDialog("form");
  };

  const openEditDialog = (city) => {
    setSelectedCity(city);
    formik.resetForm({
      values: {
        name: city.name ?? "",
        stateId: `${city.stateId ?? ""}`,
      },
    });
    setActiveDialog("form");
  };

  const handleDelete = async () => {
    if (!selectedCity) return;

    setDeleting(true);
    showLoader(
      "Deleting city",
      "Please wait while the city is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteCity(selectedCity.id);
      setCities((previous) =>
        previous.filter((city) => city.id !== selectedCity.id),
      );
      setActiveDialog(null);
      setSelectedCity(null);
      showToasts("success", "City deleted successfully.", 3000);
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
    setSelectedCity(null);
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="City"
        subtitle="Manage city and area master records."
        action={
          <ListActions
            list={list}
            exportName="cities"
            addLabel="Add city"
            onAdd={openCreateDialog}
            addDisabled={loading || saving}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search cities"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(city) => {
          setSelectedCity(city);
          setActiveDialog("delete");
        }}
      />

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedCity ? "Edit city" : "Add city"}
        description="Enter the city name and select its state."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={cityNameInputRef}
        submitDisabled={states.length === 0}
      >
        <TextField
          ref={cityNameInputRef}
          id="city-name"
          label="Name"
          required
          placeholder="e.g. Surat"
          maxLength={100}
          {...bindField(formik, "name")}
        />
        <SelectField
          id="city-state"
          label="State"
          required
          placeholder={statesLoading ? "Loading states…" : "Select a state"}
          disabled={statesLoading || saving}
          options={states.map((state) => ({
            value: String(state.id),
            label: state.countryName
              ? `${state.name} (${state.countryName})`
              : state.name,
          }))}
          hint={
            !statesLoading && states.length === 0
              ? "No states are available. Add a state before creating a city."
              : undefined
          }
          {...bindSelect(formik, "stateId")}
        />
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="city"
        description="This city will be removed from active records."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default CityPage;
