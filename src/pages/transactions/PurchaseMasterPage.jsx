import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/common/PageHeader";
import DeleteDialog from "@/components/common/DeleteDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { deletePurchase, getApiError, getPurchases, getSuppliers } from "@/services/purchases";

export default function PurchaseMasterPage() {
  const [rows, setRows] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [supplierId, setSupplierId] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageData, setPageData] = useState({ totalRecords: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [result, supplierOptions] = await Promise.all([
        getPurchases({
          pageNumber: page,
          pageSize: 20,
          search: search || undefined,
          supplierId: supplierId === "all" ? undefined : supplierId,
          from: from || undefined,
          to: to ? `${to}T23:59:59.999Z` : undefined,
        }),
        getSuppliers(),
      ]);
      setRows(result.items || []);
      setPageData(result);
      setSuppliers(supplierOptions || []);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [page, search, supplierId, from, to]);

  useEffect(() => { load(); }, [load]);

  async function confirmDelete() {
    if (!selected) return;
    setDeleting(true);
    try {
      await deletePurchase(selected.id);
      toast.success("Purchase cancelled and stock reversed.");
      setSelected(null);
      await load();
    } catch (requestError) {
      setError(getApiError(requestError));
      toast.error(getApiError(requestError));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Purchase Management" subtitle="Record supplier purchases and stock receipts." />
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input aria-label="Search purchases" className="pl-9" placeholder="Search purchase, invoice, supplier" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select value={supplierId} onValueChange={(value) => { setSupplierId(value); setPage(1); }}>
            <SelectTrigger aria-label="Filter by supplier"><SelectValue placeholder="All suppliers" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All suppliers</SelectItem>
              {suppliers.map((supplier) => <SelectItem key={supplier.id} value={String(supplier.id)}>{supplier.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input aria-label="From date" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          <Input aria-label="To date" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button variant="gold" asChild><Link to="/transactions/purchase-master/new"><Plus className="mr-2 h-4 w-4" />New purchase</Link></Button>
      </div>
      <Card>
        <CardContent className="p-0">
          {error && <p role="alert" className="p-4 text-sm text-destructive">{error}</p>}
          <Table>
            <TableHeader><TableRow>
              <TableHead>Purchase # / Date</TableHead><TableHead>Supplier / Invoice</TableHead>
              <TableHead>Subtotal</TableHead><TableHead>Discount</TableHead><TableHead>Tax</TableHead>
              <TableHead>Round-off</TableHead><TableHead>Total</TableHead><TableHead>Paid</TableHead>
              <TableHead>Method</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={10} className="py-10 text-center text-muted-foreground">Loading purchases…</TableCell></TableRow>
                : rows.map((row) => <TableRow key={row.id}>
                  <TableCell><div className="font-medium">{row.purchaseNo}</div><div className="text-xs text-muted-foreground">{new Date(row.purchaseDate).toLocaleDateString()}</div></TableCell>
                  <TableCell><div>{row.supplierName}</div><div className="text-xs text-muted-foreground">{row.invoiceNo || "No supplier invoice"}</div></TableCell>
                  <TableCell>{formatCurrency(row.subTotal)}</TableCell><TableCell>{formatCurrency(row.discountAmount)}</TableCell>
                  <TableCell>{formatCurrency(row.taxAmount)}</TableCell><TableCell>{formatCurrency(row.roundOff)}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(row.totalAmount)}</TableCell><TableCell>{formatCurrency(row.paidAmount)}</TableCell>
                  <TableCell>{row.paymentMethod || "—"}</TableCell>
                  <TableCell><div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label="View purchase" asChild><Link to={`/transactions/purchase-master/${row.id}`}><Eye className="h-4 w-4" /></Link></Button>
                    <Button variant="ghost" size="icon" aria-label="Edit purchase" asChild><Link to={`/transactions/purchase-master/${row.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
                    <Button variant="ghost" size="icon" aria-label="Cancel purchase" onClick={() => setSelected(row)}><Trash2 className="h-4 w-4" /></Button>
                  </div></TableCell>
                </TableRow>)}
              {!loading && rows.length === 0 && <TableRow><TableCell colSpan={10} className="py-10 text-center text-muted-foreground">No purchases match these filters.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{pageData.totalRecords || 0} purchase(s)</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button>
          <span className="px-2 py-1">Page {page} of {Math.max(1, pageData.totalPages || 1)}</span>
          <Button variant="outline" size="sm" disabled={page >= (pageData.totalPages || 1) || loading} onClick={() => setPage((value) => value + 1)}>Next</Button>
        </div>
      </div>
      <DeleteDialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)} onConfirm={confirmDelete} itemName="purchase" description="This cancels the purchase and reverses its stock receipt. Purchases with returns or insufficient stock cannot be cancelled." confirmDisabled={deleting} error={error} />
    </div>
  );
}
