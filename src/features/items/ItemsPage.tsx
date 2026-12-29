import { useMemo, useState } from "react";
import { Alert, Button, Card, InputAdornment, MenuItem, Stack, TextField } from "@mui/material";
import { motion } from "motion/react";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { skipToken } from "@reduxjs/toolkit/query";
import { getErrorMessage } from "../../services/api";
import { useGetItemsQuery } from "./itemsApi";
import { useActiveWarehouse } from "../warehouses/useActiveWarehouse";
import { filterItems, uniqueCategories } from "./filterItems";
import ItemSummary from "./components/ItemSummary";
import ItemForm from "./components/ItemForm";
import ItemTable from "./components/ItemTable";
import PageHeader from "../../components/PageHeader";
import ExportButton from "../../components/ExportButton";
import { fadeUp, staggerContainer } from "../../components/motion/variants";

// หน้าจัดการสินค้า: ดึงข้อมูลที่นี่ แล้วส่งต่อให้ component ย่อยแสดงผล
export default function ItemsPage() {
  const { warehouse, warehouses } = useActiveWarehouse();
  // hook จาก RTK Query: ยิง GET /api/items?warehouseId=.. ให้อัตโนมัติ (skipToken = ยังไม่รู้คลัง รอก่อน)
  const { data: items = [], isLoading, isError, error, refetch } = useGetItemsQuery(warehouse?.id ?? skipToken);
  // id ของสินค้าที่เพิ่งเพิ่ม -> ตารางจะไฮไลต์แถวนั้น
  const [newItemId, setNewItemId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  // useMemo = คำนวณใหม่เฉพาะตอนข้อมูล/คำค้นเปลี่ยน
  const categories = useMemo(() => uniqueCategories(items), [items]);
  const visible = useMemo(() => filterItems(items, query, category), [items, query, category]);

  return (
    // ทุกส่วนโผล่ไล่กันลงมาทีละชั้น
    <Stack component={motion.div} variants={staggerContainer} initial="hidden" animate="show" spacing={3}>
      <motion.div variants={fadeUp}>
        <PageHeader
          title="สินค้าคงคลัง"
          subtitle={warehouse ? `${warehouse.name} · เขต${warehouse.district}` : "ติดตามและจัดการสต็อกสินค้าในคลัง"}
          action={<ExportButton kind="items" warehouseId={warehouse?.id} />}
        />
      </motion.div>

      {isError && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={refetch}>
                ลองใหม่
              </Button>
            }
          >
            {getErrorMessage(error)}
          </Alert>
        </motion.div>
      )}

      <motion.div variants={fadeUp}>
        <ItemSummary items={items} />
      </motion.div>
      {warehouse && (
        <motion.div variants={fadeUp}>
          <ItemForm warehouseId={warehouse.id} categories={categories} onCreated={setNewItemId} />
        </motion.div>
      )}

      {/* ค้นหา + กรองหมวดหมู่ */}
      <motion.div variants={fadeUp}>
        <Card sx={{ p: 1.5, bgcolor: "rgba(255,255,255,0.8)", backdropFilter: "blur(12px)" }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <TextField
              size="small"
              fullWidth
              placeholder="ค้นหาชื่อสินค้า, SKU หรือหมวดหมู่"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
                htmlInput: { "aria-label": "ค้นหาสินค้า" },
              }}
            />
            <TextField
              select
              size="small"
              label="หมวดหมู่"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              sx={{ minWidth: { sm: 200 } }}
            >
              <MenuItem value="">ทุกหมวดหมู่</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Card>
      </motion.div>

      <motion.div variants={fadeUp}>
        <ItemTable
          items={visible}
          isLoading={isLoading || !warehouse}
          newItemId={newItemId}
          warehouses={warehouses}
          filtered={query !== "" || category !== ""}
        />
      </motion.div>
    </Stack>
  );
}
