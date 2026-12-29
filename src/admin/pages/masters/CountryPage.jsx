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
import { LoaderArea, useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";

import {
  createCountry,
  deleteCountry,
  getCountries,
  updateCountry,
} from "@/services/countries";

import { countryColumns } from "@/utils/constant";

const CountryPage = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const countryNameInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const handleSave = async (values, { resetForm }) => {
    const isEditing = Boolean(selectedCountry);
    const payload = {
      name: values.name.trim(),
      phoneCode: values.phoneCode.trim(),
      alias: values.alias.trim(),
    };

    setSaving(true);
    showLoader(
      isEditing ? "Updating country" : "Creating country",
      "Please wait while the country is saved.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      const country = selectedCountry
        ? await updateCountry(selectedCountry.id, payload)
        : await createCountry(payload);

      setCountries((previous) =>
        selectedCountry
          ? previous.map((item) => (item.id === country.id ? country : item))
          : [country, ...previous],
      );
      setActiveDialog(null);
      setSelectedCountry(null);
      resetForm();
      list.setPage(1);
      showToasts(
        "success",
        isEditing
          ? "Country updated successfully."
          : "Country created successfully.",
        3000,
      );
    } catch (saveError) {
      handleError(saveError);
    } finally {
      setSaving(false);
      hideLoader();
    }
  };

  const formik = useFormik({
    initialValues: { name: "", phoneCode: "", alias: "" },
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = "Country name is required.";
      }
      if (!values.phoneCode.trim()) {
        errors.phoneCode = "Phone code is required.";
      } else if (!/^\d+$/.test(values.phoneCode.trim())) {
        errors.phoneCode = "Phone code must contain numbers only.";
      }
      if (!values.alias.trim()) {
        errors.alias = "Country alias is required.";
      }
      return errors;
    },
    onSubmit: handleSave,
  });

  useEffect(() => {
    const loadCountries = async () => {
      setLoading(true);
      try {
        setCountries(await getCountries());
      } catch (loadError) {
        handleError(loadError);
      } finally {
        setLoading(false);
      }
    };

    loadCountries();
  }, []);

  const list = useTableList({
    rows: countries,
    columns: countryColumns,
  });

  const openCreateDialog = () => {
    setSelectedCountry(null);
    formik.resetForm({ values: { name: "", phoneCode: "", alias: "" } });
    setActiveDialog("form");
  };

  const openEditDialog = (country) => {
    setSelectedCountry(country);
    formik.resetForm({
      values: {
        name: country.name ?? "",
        phoneCode: country.phoneCode ?? "",
        alias: country.alias ?? "",
      },
    });
    setActiveDialog("form");
  };

  const handleDelete = async () => {
    if (!selectedCountry) return;

    setDeleting(true);
    showLoader(
      "Deleting country",
      "Please wait while the country is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteCountry(selectedCountry.id);
      setCountries((previous) =>
        previous.filter((country) => country.id !== selectedCountry.id),
      );
      setActiveDialog(null);
      setSelectedCountry(null);
      showToasts("success", "Country deleted successfully.", 3000);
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
    setSelectedCountry(null);
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="Country"
        subtitle="Maintain global country master data."
        action={
          <ListActions
            list={list}
            exportName="countries"
            addLabel="Add country"
            onAdd={openCreateDialog}
            addDisabled={loading || saving}
          />
        }
      />

      {/* <LoaderArea
        loading={loading}
        title="Loading countries"
        subheader="Please wait while country data is loaded."
      > */}
      <DataTable
        list={list}
        searchPlaceholder="Search countries"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(country) => {
          setSelectedCountry(country);
          setActiveDialog("delete");
        }}
      />
      {/* </LoaderArea> */}

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedCountry ? "Edit country" : "Add country"}
        description="Enter the country name, phone code, and alias."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={countryNameInputRef}
      >
        <TextField
          ref={countryNameInputRef}
          id="country-name"
          label="Name"
          required
          placeholder="e.g. India"
          {...bindField(formik, "name")}
        />
        <TextField
          id="country-phone-code"
          label="Phone Code"
          required
          inputMode="numeric"
          placeholder="e.g. 91"
          {...bindField(formik, "phoneCode")}
        />
        <TextField
          id="country-alias"
          label="Alias"
          required
          placeholder="e.g. US-XX"
          {...bindField(formik, "alias")}
        />
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="country"
        description="This country will be removed from active records."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default CountryPage;
