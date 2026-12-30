import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import DateInput from "@/components/common/DateInput";
import { Field } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger, segmentedTabsClass } from "@/components/ui/tabs";
import { settingsDefaults, settingsSections } from "@/config/storeSettings";
import { useClientTheme } from "@/context/ClientThemeContext";
import { activateFinancialYear, getFinancialYears } from "@/services/financialYears";
import { getStoredSettings, storeSettings } from "@/services/settings";

function useFinancialYears() {
  const [state, setState] = useState({ years: [], status: "loading" });

  useEffect(() => {
    let active = true;
    getFinancialYears()
      .then((years) => active && setState({ years: years || [], status: "ready" }))
      .catch(() => active && setState({ years: [], status: "error" }));
    return () => { active = false; };
  }, []);

  async function activate(id) {
    await activateFinancialYear(id);
    setState((current) => ({
      ...current,
      years: current.years.map((year) => ({ ...year, isActive: String(year.id) === id })),
    }));
  }

  return { ...state, activeId: String(state.years.find((year) => year.isActive)?.id ?? ""), activate };
}

function SettingsSelect({ id, value, onChange, options, placeholder, disabled, describedBy }) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} aria-describedby={describedBy} className="h-10 max-md:h-11">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function FinancialYearField({ id, value, onChange, years }) {
  const hint =
    years.status === "error"
      ? "Couldn't load financial years."
      : years.status === "ready" && years.years.length === 0
        ? "No financial years added yet."
        : "";

  return (
    <>
      <SettingsSelect
        id={id}
        value={value}
        onChange={onChange}
        options={years.years.map((year) => ({ value: String(year.id), label: year.name }))}
        placeholder={years.status === "loading" ? "Loading…" : "Choose a year"}
        disabled={years.years.length === 0}
        describedBy={`${id}-hint`}
      />
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {hint} <Link to="/settings/financial-year" className="text-primary hover:underline">Manage financial years</Link>
      </p>
    </>
  );
}

export default function Settings() {
  const { selectedTheme } = useClientTheme();
  const financialYears = useFinancialYears();
  const [section, setSection] = useState(settingsSections[0].id);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState(() => ({
    ...settingsDefaults,
    businessName: selectedTheme.name,
    ...getStoredSettings(),
  }));

  const chosenYear = values.financialYearId ?? financialYears.activeId;

  function update(id, value) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  async function handleSave(event, fields) {
    event.preventDefault();
    setSaving(true);
    try {
      // The active financial year lives on the server; every other field stays in this browser.
      if (fields.some((field) => field.type === "financialYear") && chosenYear !== financialYears.activeId) {
        await financialYears.activate(chosenYear);
      }
      const saved = fields.filter((field) => field.type !== "financialYear");
      storeSettings(Object.fromEntries(saved.map((field) => [field.id, values[field.id] ?? ""])));
      toast.success("Settings saved");
    } catch (error) {
      toast.error(`Couldn't save settings. ${error?.message || "Try again."}`);
    } finally {
      setSaving(false);
    }
  }

  function renderField(field) {
    const id = `setting-${field.id}`;
    if (field.type === "financialYear") {
      return (
        <FinancialYearField id={id} value={chosenYear} onChange={(value) => update(field.id, value)} years={financialYears} />
      );
    }
    if (field.options) {
      return (
        <SettingsSelect
          id={id}
          value={values[field.id]}
          onChange={(value) => update(field.id, value)}
          options={field.options.map((option) => ({ value: option, label: option }))}
        />
      );
    }
    if (field.type === "date") {
      return <DateInput id={id} value={values[field.id]} onChange={(value) => update(field.id, value)} className="h-10 max-md:h-11" />;
    }
    const { id: fieldId, label, uppercase, ...inputProps } = field;
    return (
      <Input
        {...inputProps}
        id={id}
        value={values[fieldId] ?? ""}
        onChange={(event) => update(fieldId, uppercase ? event.target.value.toUpperCase() : event.target.value)}
        className="h-10 max-md:h-11"
      />
    );
  }

  return (
    <div>
      <PageHeader title="Settings" />
      <Card className="p-4">
        <Tabs value={section} onValueChange={setSection}>
          <TabsList aria-label="Settings" className={segmentedTabsClass}>
            {settingsSections.map(({ id, label }) => <TabsTrigger key={id} value={id}>{label}</TabsTrigger>)}
          </TabsList>
          {settingsSections.map(({ id, fields }) => (
            <TabsContent key={id} value={id} className="mt-[18px]">
              <form onSubmit={(event) => handleSave(event, fields)}>
                <div className="grid gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
                  {fields.map((field) => (
                    <Field key={field.id} id={`setting-${field.id}`} label={field.label} required={field.required}>
                      {renderField(field)}
                    </Field>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>
                  <p className="text-xs text-muted-foreground">
                    {id === "financialYear"
                      ? "Current year is saved to the server. Other fields are kept in this browser and don't affect other screens yet."
                      : "Kept in this browser until a settings service is connected. Other screens don't use these values yet."}
                  </p>
                </div>
              </form>
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </div>
  );
}
