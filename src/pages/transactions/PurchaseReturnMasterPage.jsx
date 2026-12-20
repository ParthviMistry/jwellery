import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Plus, Search } from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { getApiError, getPurchaseReturns, getSuppliers } from "@/services/purchases";

export default function PurchaseReturnMasterPage() {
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
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [result, supplierOptions] = await Promise.all([
        getPurchaseReturns({ pageNumber: page, pageSize: 20, search: search || undefined, supplierId: supplierId === "all" ? undefined : supplierId, from: from || undefined, to: to ? `${to}T23:59:59.999Z` : undefined }),
        getSuppliers(),
      ]);
      setRows(result.items || []);
      setPageData(result);
      setSuppliers(supplierOptions || []);
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setLoading(false); }
  }, [page, search, supplierId, from, to]);
  useEffect(() => { load(); }, [load]);
  return <div className="space-y-4">
    <PageHeader title="Purchase Returns" subtitle="Record returns against original purchases; stock is reduced transactionally." />
    <Card><CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="relative sm:col-span-2 lg:col-span-2"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" aria-label="Search purchase returns" placeholder="Search return, purchase, supplier" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
      <Select value={supplierId} onValueChange={(value) => { setSupplierId(value); setPage(1); }}><SelectTrigger aria-label="Filter by supplier"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All suppliers</SelectItem>{suppliers.map((supplier) => <SelectItem key={supplier.id} value={String(supplier.id)}>{supplier.name}</SelectItem>)}</SelectContent></Select>
      <Input aria-label="From date" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
      <Input aria-label="To date" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
    </CardContent></Card>
    <div className="flex justify-end"><Button variant="gold" asChild><Link to="/transactions/purchase-return-master/new"><Plus className="mr-2 h-4 w-4" />New return</Link></Button></div>
    <Card><CardContent className="p-0">
      {error && <p role="alert" className="p-4 text-sm text-destructive">{error}</p>}
      <Table><TableHeader><TableRow><TableHead>Return # / Date</TableHead><TableHead>Original purchase</TableHead><TableHead>Supplier</TableHead><TableHead>Total return</TableHead><TableHead>Refunded amount</TableHead><TableHead>Refund method</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
        <TableBody>
          {loading ? <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">Loading returns…</TableCell></TableRow>
            : rows.map((row) => <TableRow key={row.id}><TableCell>{row.purchaseReturnNo}<div className="text-xs text-muted-foreground">{new Date(row.returnDate).toLocaleDateString()}</div></TableCell><TableCell><Link className="underline" to={`/transactions/purchase-master/${row.purchaseMasterId}`}>{row.purchaseNo}</Link></TableCell><TableCell>{row.supplierName}</TableCell><TableCell>{formatCurrency(row.totalAmount)}</TableCell><TableCell>{formatCurrency(row.refundedAmount)}</TableCell><TableCell>{row.refundMethod || "—"}</TableCell><TableCell><Button variant="ghost" size="icon" aria-label="View purchase return" asChild><Link to={`/transactions/purchase-return-master/${row.id}`}><Eye className="h-4 w-4" /></Link></Button></TableCell></TableRow>)}
          {!loading && rows.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">No purchase returns match these filters.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </CardContent></Card>
    <div className="flex items-center justify-between text-sm text-muted-foreground"><span>{pageData.totalRecords || 0} return(s)</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="px-2 py-1">Page {page} of {Math.max(1, pageData.totalPages || 1)}</span><Button variant="outline" size="sm" disabled={page >= (pageData.totalPages || 1) || loading} onClick={() => setPage((value) => value + 1)}>Next</Button></div></div>
  </div>;
}
