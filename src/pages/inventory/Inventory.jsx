import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, PackageCheck, Search } from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { getApiError, getProducts } from "@/services/purchases";

function deriveStatus(stock) {
  if (stock <= 0) return "Out of Stock";
  if (stock <= 5) return "Low Stock";
  return "Active";
}

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    getProducts().then(setProducts).catch((requestError) => setError(getApiError(requestError))).finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(() => products.filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(search.trim().toLowerCase())), [products, search]);
  const lowStock = products.filter((product) => product.stockQuantity > 0 && product.stockQuantity <= 5).length;
  const outOfStock = products.filter((product) => product.stockQuantity <= 0).length;

  return <div className="space-y-4">
    <PageHeader title="Inventory" subtitle="Stock levels across your catalog." />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard label="Total SKUs" value={products.length} icon={PackageCheck} />
      <StatCard label="Low stock" value={lowStock} icon={AlertTriangle} positive={false} />
      <StatCard label="Out of stock" value={outOfStock} icon={AlertTriangle} positive={false} />
    </div>
    <Card><CardContent className="p-4"><div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" aria-label="Search inventory" placeholder="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} /></div></CardContent></Card>
    <Card><CardContent className="p-0">
      {error && <p role="alert" className="p-4 text-sm text-destructive">{error}</p>}
      <Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>In stock</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>
        {loading ? <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">Loading inventory…</TableCell></TableRow>
          : filtered.map((product) => <TableRow key={product.id}><TableCell className="font-medium">{product.name}</TableCell><TableCell className="font-mono text-xs text-muted-foreground">{product.sku}</TableCell><TableCell>{product.stockQuantity}</TableCell><TableCell><Badge variant={product.stockQuantity <= 0 ? "destructive" : "secondary"}>{deriveStatus(product.stockQuantity)}</Badge></TableCell></TableRow>)}
        {!loading && filtered.length === 0 && <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">No inventory items match this search.</TableCell></TableRow>}
      </TableBody></Table>
      <p className="border-t border-border p-3 text-xs text-muted-foreground">Stock is adjusted by completed purchase and purchase-return transactions. Manual stock adjustments are not enabled in this module.</p>
    </CardContent></Card>
  </div>;
}
