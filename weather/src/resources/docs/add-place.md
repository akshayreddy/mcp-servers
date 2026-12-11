# How to add a place

1. **Check it isn't already there.** Search `src/resources/places.json` for the name and for likely aliases.
2. **Find the coordinates.** Look the place up on a map and note its latitude and longitude in decimal degrees (for example `12.936`, `77.714`).
3. **Create a branch** for your change.
4. **Run the script** from the `weather` folder.

   Interactive (it asks for each value):

   ```
   npm run add-place
   ```

   Or with flags:

   ```
   npm run add-place -- --name "Panathur" --state "Karnataka" --country "India" --zone east --latitude 12.936 --longitude 77.714 --aliases "panathur road"
   ```

   - `--zone` is optional. Use it only for big cities: `north`, `south`, `east`, `west` or `center`.
   - `--aliases` is optional: other names people use, separated by commas.
   - Capital letters are fine. The script stores everything in lowercase.

5. **Check the result.** The script keeps the file sorted and prints what it added. Open `src/resources/places.json` and look at the diff.
6. **Validate** the whole file:

   ```
   npm run validate-places
   ```

7. **Test it** (optional): ask the weather tool for the new place by name.
8. **Commit** only `src/resources/places.json` and open a pull request.

## If it fails

- *Duplicate name or alias*: the same state and country already has that name. Use `npm run update-place` instead, or pick a different alias.
- *Latitude or longitude out of range*: latitude is -90 to 90, longitude is -180 to 180.
- *Invalid zone*: it must be one of `north`, `south`, `east`, `west`, `center`.
