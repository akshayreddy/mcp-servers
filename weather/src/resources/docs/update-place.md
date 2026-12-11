# How to update a place

Use this to fix coordinates, rename a place, change its zone, or change its aliases.

1. **Find the current entry** in `src/resources/places.json`, so you know its name, state and country.
2. **Create a branch** for your change.
3. **Run the script** from the `weather` folder.

   Interactive: it shows the current value of each field in brackets. Press Enter to keep a value, or type a new one.

   ```
   npm run update-place
   ```

   Or with flags. `--name` finds the place, and the other flags say what to change:

   ```
   npm run update-place -- --name "Panathur" --latitude 12.9365 --longitude 77.7145
   ```

   Available flags:

   - To find the place: `--name`, plus `--state` and `--country` if the name exists in more than one place
   - To change it: `--new-name`, `--new-state`, `--new-country`, `--zone`, `--latitude`, `--longitude`, `--aliases`
   - `--zone none` removes the zone, and `--aliases none` removes all aliases
   - `--aliases` replaces the whole list, so include the aliases you want to keep

4. **Check the result.** The script prints each field it changed (before and after). Check the diff in `src/resources/places.json`.
5. **Validate** the whole file:

   ```
   npm run validate-places
   ```

6. **Commit** only `src/resources/places.json` and open a pull request. Say why you changed it, and where you got new coordinates from.

## If it fails

- *"matches more than one place"*: add `--state` and `--country`, or choose the number when the script asks.
- *Duplicate name or alias after the change*: another place in the same state and country already uses it.
