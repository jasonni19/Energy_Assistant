import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { uploadBillAction } from "@/server/actions/bills";

type LocationOption = {
  id: string;
  name: string;
};

export function BillUploadForm({
  locations,
}: {
  locations: LocationOption[];
}) {
  return (
    <form action={uploadBillAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="locationId">Location</Label>
        <Select id="locationId" name="locationId" required defaultValue={locations[0]?.id}>
          {locations.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="billFile">Bill PDF or photo</Label>
        <Input
          id="billFile"
          name="billFile"
          type="file"
          accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
          required
        />
      </div>
      <p className="text-sm text-muted-foreground">
        The parser is intentionally conservative. Uploaded bills land in a review-required state so the user confirms all fields before analysis.
      </p>
      <Button type="submit">Upload and review</Button>
    </form>
  );
}
