import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";

import { Select } from "@/components/ui/select";
import CommonDialog from "@/components/common/CommonDialog";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { SelectField, SwitchField, TextField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { bindField, bindSelect } from "@/lib/form";
import { useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";
import {
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  updateAdminUser,
} from "@/services/adminUsers";
import { adminUserColumns, statusFilter } from "@/utils/constant";
const userTypes = ["Admin", "Supplier", "OrderManagement"];

const AdminUserPage = () => {
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedAdminUser, setSelectedAdminUser] = useState(null);
  const nameInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      userType: "",
      phoneNo: "",
      address: "",
      isActive: true,
    },
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = "Name is required.";
      } else if (values.name.trim().length > 200) {
        errors.name = "Name cannot exceed 200 characters.";
      }

      if (!values.email.trim()) {
        errors.email = "Email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        errors.email = "Enter a valid email address.";
      } else if (values.email.trim().length > 256) {
        errors.email = "Email cannot exceed 256 characters.";
      }

      if (!selectedAdminUser && !values.password) {
        errors.password = "Password is required.";
      } else if (values.password && values.password.length < 6) {
        errors.password = "Password must be at least 6 characters.";
      }

      if (!userTypes.includes(values.userType)) {
        errors.userType = "Please select a user type.";
      }
      if (values.phoneNo.length > 50) {
        errors.phoneNo = "Phone number cannot exceed 50 characters.";
      }
      if (values.address.length > 500) {
        errors.address = "Address cannot exceed 500 characters.";
      }

      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      const isEditing = Boolean(selectedAdminUser);
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        userType: values.userType,
        phoneNo: values.phoneNo.trim() || null,
        address: values.address.trim() || null,
        isActive: values.isActive,
        ...(!isEditing ? { password: values.password } : {}),
        ...(isEditing && values.password ? { password: values.password } : {}),
      };

      setSaving(true);
      showLoader(
        isEditing ? "Updating admin user" : "Creating admin user",
        "Please wait while the admin user is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        const adminUser = selectedAdminUser
          ? await updateAdminUser(selectedAdminUser.id, payload)
          : await createAdminUser(payload);

        setAdminUsers((previous) =>
          selectedAdminUser
            ? previous.map((user) =>
                user.id === adminUser.id ? adminUser : user,
              )
            : [adminUser, ...previous],
        );
        setActiveDialog(null);
        setSelectedAdminUser(null);
        resetForm();
        list.setPage(1);
        showToasts(
          "success",
          isEditing
            ? "Admin user updated successfully."
            : "Admin user created successfully.",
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

    const loadAdminUsers = async () => {
      setLoading(true);
      try {
        const result = await getAdminUsers();
        if (active) setAdminUsers(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAdminUsers();
    return () => {
      active = false;
    };
  }, []);

  const list = useTableList({
    rows: adminUsers,
    columns: adminUserColumns,
    filters: [
      { id: "userType", label: "User type", value: (user) => user.userType },
      statusFilter,
    ],
    searchText: (user) => user.address,
  });

  const openCreateDialog = () => {
    setSelectedAdminUser(null);
    formik.resetForm({
      values: {
        name: "",
        email: "",
        password: "",
        userType: "",
        phoneNo: "",
        address: "",
        isActive: true,
      },
    });
    setActiveDialog("form");
  };

  const openEditDialog = (adminUser) => {
    setSelectedAdminUser(adminUser);
    formik.resetForm({
      values: {
        name: adminUser.name ?? "",
        email: adminUser.email ?? "",
        password: "",
        userType: adminUser.userType ?? "",
        phoneNo: adminUser.phoneNo ?? "",
        address: adminUser.address ?? "",
        isActive: Boolean(adminUser.isActive),
      },
    });
    setActiveDialog("form");
  };

  const handleDelete = async () => {
    if (!selectedAdminUser) return;

    setDeleting(true);
    showLoader(
      "Deleting admin user",
      "Please wait while the admin user is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteAdminUser(selectedAdminUser.id);
      setAdminUsers((previous) =>
        previous.filter((user) => user.id !== selectedAdminUser.id),
      );
      setActiveDialog(null);
      setSelectedAdminUser(null);
      showToasts("success", "Admin user deleted successfully.", 3000);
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
    setSelectedAdminUser(null);
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="Admin User"
        subtitle="Manage internal admin personnel and operational roles."
        action={
          <ListActions
            list={list}
            exportName="admin-users"
            addLabel="Add admin user"
            onAdd={openCreateDialog}
            addDisabled={loading || saving}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search admin users"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(adminUser) => {
          setSelectedAdminUser(adminUser);
          setActiveDialog("delete");
        }}
      />

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedAdminUser ? "Edit admin user" : "Add admin user"}
        description="Enter the user details and assign an operational role."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={nameInputRef}
        className="max-w-2xl"
      >
        <TextField ref={nameInputRef} id="admin-user-name" label="Name" required placeholder="Full name" maxLength={200} {...bindField(formik, "name")} />
        <TextField id="admin-user-email" label="Email" required type="email" placeholder="name@example.com" maxLength={256} {...bindField(formik, "email")} />
        <TextField
          id="admin-user-password"
          label="Password"
          required={!selectedAdminUser}
          type="password"
          autoComplete="new-password"
          placeholder={selectedAdminUser ? "Leave blank to keep current password" : "At least 6 characters"}
          {...bindField(formik, "password")}
        />
        <SelectField id="admin-user-type" label="User Type" required placeholder="Select a user type" options={userTypes} disabled={saving} {...bindSelect(formik, "userType")} />
        <TextField id="admin-user-phone" label="Phone Number" placeholder="+91 99999 99999" maxLength={50} {...bindField(formik, "phoneNo")} />
        <TextareaField id="admin-user-address" label="Address" className="md:col-span-2" placeholder="User address" maxLength={500} rows={3} {...bindField(formik, "address")} />
        <SwitchField
          id="admin-user-active"
          label="Active"
          hint="Allow this user to access the admin portal."
          className="md:col-span-2"
          checked={formik.values.isActive}
          onChange={(checked) => formik.setFieldValue("isActive", checked)}
          disabled={saving}
        />
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="admin user"
        description="This admin user will be removed from active records."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default AdminUserPage;
